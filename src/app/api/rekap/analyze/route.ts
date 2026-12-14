import { NextResponse } from "next/server";
import {
  parseTransactions,
  type ParsedTransactionItem,
} from "@/src/lib/agents/parserAgent";
import { calculateTransactions } from "@/src/lib/agents/calculator";
import { auditTransactions } from "@/src/lib/agents/auditorAgent";
import { createServerSupabaseClient } from "@/src/lib/supabase/server";
import type {
  DailyRecap,
  TransactionItem,
} from "@/src/lib/types/transaction";

interface AnalyzeRequest {
  rawInput: string;
  businessName?: string;
  recapDate?: string;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan.";
}

function isAnalyzeRequest(value: unknown): value is AnalyzeRequest {
  if (!value || typeof value !== "object") {
    return false;
  }

  const body = value as Record<string, unknown>;
  if (
    typeof body.rawInput !== "string" ||
    body.rawInput.trim().length === 0
  ) {
    return false;
  }

  if (
    body.businessName !== undefined &&
    typeof body.businessName !== "string"
  ) {
    return false;
  }

  return (
    body.recapDate === undefined ||
    (typeof body.recapDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(body.recapDate))
  );
}

function toCalculationItems(
  parsedItems: readonly ParsedTransactionItem[],
): TransactionItem[] {
  return parsedItems.map((item, index) => ({
    id: `pending-${index}`,
    recap_id: "pending",
    description: item.description,
    type: item.type,
    amount: item.amount,
    category: item.suggested_category,
    ai_suggested_category: item.suggested_category,
    confidence: item.confidence,
    needs_review: item.needs_review,
    review_reason: item.review_reason,
    is_verified_by_user: false,
    created_at: new Date().toISOString(),
  }));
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

  if (!isAnalyzeRequest(body)) {
    return NextResponse.json(
      {
        error:
          "rawInput wajib diisi; businessName dan recapDate harus memiliki format yang valid.",
      },
      { status: 400 },
    );
  }

  try {
    const parsedItems = await parseTransactions(
      body.rawInput.trim(),
      body.businessName?.trim() ?? "",
    );

    if (parsedItems.length === 0) {
      return NextResponse.json(
        {
          error:
            "Parser tidak menemukan transaksi yang valid. Periksa catatan lalu coba lagi.",
        },
        { status: 422 },
      );
    }

    const calculationItems = toCalculationItems(parsedItems);
    const calculation = calculateTransactions(calculationItems);
    const audit = await auditTransactions(calculationItems, calculation);
    const supabase = createServerSupabaseClient();

    const recapInsert = {
      recap_date:
        body.recapDate ?? new Date().toISOString().slice(0, 10),
      business_name: body.businessName?.trim() || "Usaha Saya",
      raw_input: body.rawInput.trim(),
      total_income: calculation.total_income,
      total_expense: calculation.total_expense,
      net_cashflow: calculation.net_cashflow,
      ai_summary: audit.summary_text,
      ai_warnings: audit.warnings,
      ai_tip: audit.actionable_tip,
      status: "pending_review",
    };

    const { data: recapRow, error: recapError } = await supabase
      .from("daily_recaps")
      .insert(recapInsert)
      .select("*")
      .single();

    if (recapError || !recapRow) {
      throw new Error(
        `Gagal menyimpan sesi rekap: ${recapError?.message ?? "data kosong."}`,
      );
    }

    const recap = recapRow as DailyRecap;
    const itemInsert = parsedItems.map((item) => ({
      recap_id: recap.id,
      description: item.description,
      type: item.type,
      amount: item.amount,
      category: item.suggested_category,
      ai_suggested_category: item.suggested_category,
      confidence: item.confidence,
      needs_review: item.needs_review,
      review_reason: item.review_reason,
      is_verified_by_user: false,
    }));

    const { data: itemRows, error: itemError } = await supabase
      .from("transaction_items")
      .insert(itemInsert)
      .select("*");

    if (itemError || !itemRows || itemRows.length !== parsedItems.length) {
      const cleanup = await supabase
        .from("daily_recaps")
        .delete()
        .eq("id", recap.id);

      const cleanupDetail = cleanup.error
        ? ` Pembersihan sesi gagal: ${cleanup.error.message}`
        : "";
      throw new Error(
        `Gagal menyimpan item transaksi: ${itemError?.message ?? "jumlah data tidak sesuai."}${cleanupDetail}`,
      );
    }

    return NextResponse.json(
      {
        recap: {
          ...recap,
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
