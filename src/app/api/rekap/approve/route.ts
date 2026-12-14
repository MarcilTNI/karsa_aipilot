import { NextResponse } from "next/server";
import { calculateTransactions } from "@/src/lib/agents/calculator";
import {
  isTransactionCategory,
} from "@/src/lib/agents/parserAgent";
import { createServerSupabaseClient } from "@/src/lib/supabase/server";
import type {
  DailyRecap,
  TransactionItem,
  TransactionItemInput,
  TransactionType,
} from "@/src/lib/types/transaction";

interface ApproveRequest {
  recapId: string;
  items: TransactionItemInput[];
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function isTransactionItemInput(
  value: unknown,
): value is TransactionItemInput {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidOptionalFields =
    (value.id === undefined || typeof value.id === "string") &&
    (value.ai_suggested_category === undefined ||
      value.ai_suggested_category === null ||
      isTransactionCategory(value.ai_suggested_category)) &&
    (value.confidence === undefined ||
      (typeof value.confidence === "number" &&
        Number.isFinite(value.confidence) &&
        value.confidence >= 0 &&
        value.confidence <= 1)) &&
    (value.review_reason === undefined ||
      value.review_reason === null ||
      typeof value.review_reason === "string") &&
    (value.is_verified_by_user === undefined ||
      typeof value.is_verified_by_user === "boolean");

  return (
    typeof value.description === "string" &&
    value.description.trim().length > 0 &&
    (value.type === "income" || value.type === "expense") &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    value.amount >= 0 &&
    isTransactionCategory(value.category) &&
    typeof value.needs_review === "boolean" &&
    hasValidOptionalFields
  );
}

function isApproveRequest(value: unknown): value is ApproveRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.recapId === "string" &&
    value.recapId.trim().length > 0 &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isTransactionItemInput)
  );
}

function toItemInsert(
  recapId: string,
  item: TransactionItemInput,
) {
  return {
    recap_id: recapId,
    description: item.description.trim(),
    type: item.type as TransactionType,
    amount: item.amount,
    category: item.category,
    ai_suggested_category: item.ai_suggested_category ?? null,
    confidence: item.confidence ?? 1,
    needs_review: item.needs_review,
    review_reason: item.review_reason ?? null,
    is_verified_by_user: true,
  };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid." },
      { status: 400 },
    );
  }

  if (!isApproveRequest(body)) {
    return NextResponse.json(
      {
        error:
          "recapId dan daftar items wajib diisi dengan format transaksi yang valid.",
      },
      { status: 400 },
    );
  }

  try {
    const supabase = createServerSupabaseClient();
    const recapId = body.recapId.trim();
    const calculation = calculateTransactions(body.items);

    const { data: recapRow, error: recapLookupError } = await supabase
      .from("daily_recaps")
      .select("id,status")
      .eq("id", recapId)
      .maybeSingle();

    if (recapLookupError) {
      throw new Error(
        `Gagal membaca sesi rekap: ${recapLookupError.message}`,
      );
    }

    if (!recapRow) {
      return NextResponse.json(
        { error: "Sesi rekap tidak ditemukan." },
        { status: 404 },
      );
    }

    if (recapRow.status === "approved") {
      return NextResponse.json(
        { error: "Sesi rekap sudah disetujui dan dikunci." },
        { status: 409 },
      );
    }

    const { data: existingRows, error: existingError } = await supabase
      .from("transaction_items")
      .select("id")
      .eq("recap_id", recapId);

    if (existingError) {
      throw new Error(
        `Gagal membaca item rekap: ${existingError.message}`,
      );
    }

    const existingIds = new Set(
      (existingRows ?? []).map((row) => row.id as string),
    );
    const reviewedIds = new Set<string>();
    for (const item of body.items) {
      if (item.id && existingIds.has(item.id)) {
        reviewedIds.add(item.id);
      }
    }

    for (const item of body.items) {
      const itemInsert = toItemInsert(recapId, item);

      if (item.id && existingIds.has(item.id)) {
        const { error } = await supabase
          .from("transaction_items")
          .update(itemInsert)
          .eq("id", item.id)
          .eq("recap_id", recapId);

        if (error) {
          throw new Error(
            `Gagal memperbarui item transaksi: ${error.message}`,
          );
        }
      } else {
        const { error } = await supabase
          .from("transaction_items")
          .insert(itemInsert);

        if (error) {
          throw new Error(
            `Gagal menambahkan item transaksi: ${error.message}`,
          );
        }
      }
    }

    for (const existingId of existingIds) {
      if (!reviewedIds.has(existingId)) {
        const { error } = await supabase
          .from("transaction_items")
          .delete()
          .eq("id", existingId)
          .eq("recap_id", recapId);

        if (error) {
          throw new Error(
            `Gagal menghapus item transaksi: ${error.message}`,
          );
        }
      }
    }

    const approvedAt = new Date().toISOString();
    const { data: approvedRecap, error: approveError } = await supabase
      .from("daily_recaps")
      .update({
        total_income: calculation.total_income,
        total_expense: calculation.total_expense,
        net_cashflow: calculation.net_cashflow,
        status: "approved",
        approved_at: approvedAt,
      })
      .eq("id", recapId)
      .eq("status", "pending_review")
      .select("*")
      .single();

    if (approveError || !approvedRecap) {
      throw new Error(
        `Gagal mengunci sesi rekap: ${approveError?.message ?? "status tidak dapat diperbarui."}`,
      );
    }

    const { data: itemRows, error: itemReadError } = await supabase
      .from("transaction_items")
      .select("*")
      .eq("recap_id", recapId)
      .order("created_at", { ascending: true });

    if (itemReadError || !itemRows) {
      throw new Error(
        `Gagal membaca item final: ${itemReadError?.message ?? "data kosong."}`,
      );
    }

    return NextResponse.json(
      {
        recap: {
          ...(approvedRecap as DailyRecap),
          items: itemRows as TransactionItem[],
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
