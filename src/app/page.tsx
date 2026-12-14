"use client";

import { useMemo, useState } from "react";
import { AuditorInsightCard } from "@/src/components/dashboard/AuditorInsightCard";
import { ReviewTablePanel } from "@/src/components/dashboard/ReviewTablePanel";
import { SummaryCards } from "@/src/components/dashboard/SummaryCards";
import {
  DEMO_PRESETS,
  TransactionInputPanel,
} from "@/src/components/dashboard/TransactionInputPanel";
import { TopNavigation } from "@/src/components/navigation/TopNavigation";
import type {
  CategoryType,
  DailyRecap,
  TransactionItem,
} from "@/src/lib/types/transaction";

const SAMPLE_INPUT =
  "Jual kopi susu 45 gelas 675rb, beli susu UHT 120.000, bayar token listrik 100rb, beli es batu 15rb, ambil kas pribadi 50rb?";

const INITIAL_ITEMS: TransactionItem[] = [
  {
    id: "tx-1",
    recap_id: "demo-recap",
    description: "Penjualan kopi susu",
    type: "income",
    amount: 675000,
    category: "Penjualan Produk",
    ai_suggested_category: "Penjualan Produk",
    confidence: 0.98,
    needs_review: false,
    review_reason: null,
    is_verified_by_user: false,
    created_at: "2026-12-14T08:10:00+07:00",
  },
  {
    id: "tx-2",
    recap_id: "demo-recap",
    description: "Beli susu UHT",
    type: "expense",
    amount: 120000,
    category: "Bahan Baku",
    ai_suggested_category: "Bahan Baku",
    confidence: 0.96,
    needs_review: false,
    review_reason: null,
    is_verified_by_user: false,
    created_at: "2026-12-14T09:05:00+07:00",
  },
  {
    id: "tx-3",
    recap_id: "demo-recap",
    description: "Bayar token listrik",
    type: "expense",
    amount: 100000,
    category: "Operasional & Utilitas",
    ai_suggested_category: "Operasional & Utilitas",
    confidence: 0.94,
    needs_review: false,
    review_reason: null,
    is_verified_by_user: false,
    created_at: "2026-12-14T10:20:00+07:00",
  },
  {
    id: "tx-4",
    recap_id: "demo-recap",
    description: "Beli es batu",
    type: "expense",
    amount: 15000,
    category: "Bahan Baku",
    ai_suggested_category: "Bahan Baku",
    confidence: 0.91,
    needs_review: false,
    review_reason: null,
    is_verified_by_user: false,
    created_at: "2026-12-14T11:15:00+07:00",
  },
  {
    id: "tx-5",
    recap_id: "demo-recap",
    description: "Ambil kas pribadi",
    type: "expense",
    amount: 50000,
    category: "Prive / Pribadi",
    ai_suggested_category: "Prive / Pribadi",
    confidence: 0.89,
    needs_review: true,
    review_reason:
      "Pengambilan pribadi perlu dipisahkan dari biaya operasional usaha.",
    is_verified_by_user: false,
    created_at: "2026-12-14T12:40:00+07:00",
  },
];

const PRESET_SCENARIOS = [
  {
    input: DEMO_PRESETS[0].input,
    items: INITIAL_ITEMS,
    summary:
      "Kedai kopi mencatat penjualan yang kuat dengan pengeluaran bahan baku dan operasional yang masih wajar.",
    tip: "Pantau rasio biaya bahan baku agar margin tetap sehat.",
  },
  {
    input: DEMO_PRESETS[1].input,
    items: [
      {
        id: "preset-2-1",
        recap_id: "demo-recap",
        description: "Penjualan sembako",
        type: "income",
        amount: 3850000,
        category: "Penjualan Produk",
        ai_suggested_category: "Penjualan Produk",
        confidence: 0.97,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T08:00:00+07:00",
      },
      {
        id: "preset-2-2",
        recap_id: "demo-recap",
        description: "Belanja stok barang",
        type: "expense",
        amount: 2100000,
        category: "Bahan Baku",
        ai_suggested_category: "Bahan Baku",
        confidence: 0.96,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T09:10:00+07:00",
      },
      {
        id: "preset-2-3",
        recap_id: "demo-recap",
        description: "Ongkos kirim",
        type: "expense",
        amount: 180000,
        category: "Operasional & Utilitas",
        ai_suggested_category: "Operasional & Utilitas",
        confidence: 0.94,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T10:15:00+07:00",
      },
      {
        id: "preset-2-4",
        recap_id: "demo-recap",
        description: "Transfer ke rekening pribadi",
        type: "expense",
        amount: 750000,
        category: "Prive / Pribadi",
        ai_suggested_category: "Prive / Pribadi",
        confidence: 0.88,
        needs_review: true,
        review_reason:
          "Transfer pribadi perlu dipisahkan dari pengeluaran usaha.",
        is_verified_by_user: false,
        created_at: "2026-12-14T11:30:00+07:00",
      },
      {
        id: "preset-2-5",
        recap_id: "demo-recap",
        description: "Ambil tunai tanpa keterangan",
        type: "expense",
        amount: 2500000,
        category: "Lain-lain (Perlu Cek)",
        ai_suggested_category: null,
        confidence: 0.42,
        needs_review: true,
        review_reason:
          "Nominal besar dan keterangan tidak cukup jelas untuk dikategorikan.",
        is_verified_by_user: false,
        created_at: "2026-12-14T12:45:00+07:00",
      },
    ] satisfies TransactionItem[],
    summary:
      "Toko kelontong memiliki transaksi besar yang perlu ditinjau, terutama pengeluaran pribadi dan penarikan tunai tanpa keterangan.",
    tip: "Minta bukti atau alasan untuk penarikan tunai sebelum menyetujui rekap.",
  },
  {
    input: DEMO_PRESETS[2].input,
    items: [
      {
        id: "preset-3-1",
        recap_id: "demo-recap",
        description: "Penjualan nasi ayam dan minuman",
        type: "income",
        amount: 2450000,
        category: "Penjualan Produk",
        ai_suggested_category: "Penjualan Produk",
        confidence: 0.98,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T08:20:00+07:00",
      },
      {
        id: "preset-3-2",
        recap_id: "demo-recap",
        description: "Bahan dapur dan ayam",
        type: "expense",
        amount: 980000,
        category: "Bahan Baku",
        ai_suggested_category: "Bahan Baku",
        confidence: 0.97,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T09:25:00+07:00",
      },
      {
        id: "preset-3-3",
        recap_id: "demo-recap",
        description: "Pembelian gas",
        type: "expense",
        amount: 420000,
        category: "Operasional & Utilitas",
        ai_suggested_category: "Operasional & Utilitas",
        confidence: 0.95,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T10:40:00+07:00",
      },
      {
        id: "preset-3-4",
        recap_id: "demo-recap",
        description: "Biaya kebersihan",
        type: "expense",
        amount: 75000,
        category: "Operasional & Utilitas",
        ai_suggested_category: "Operasional & Utilitas",
        confidence: 0.93,
        needs_review: false,
        review_reason: null,
        is_verified_by_user: false,
        created_at: "2026-12-14T11:50:00+07:00",
      },
      {
        id: "preset-3-5",
        recap_id: "demo-recap",
        description: "Selisih kasir",
        type: "expense",
        amount: 50000,
        category: "Lain-lain (Perlu Cek)",
        ai_suggested_category: null,
        confidence: 0.55,
        needs_review: true,
        review_reason:
          "Selisih kasir perlu dicek terhadap catatan pembayaran harian.",
        is_verified_by_user: false,
        created_at: "2026-12-14T13:15:00+07:00",
      },
    ] satisfies TransactionItem[],
    summary:
      "Warung makan mencatat penjualan tinggi dan pengeluaran bahan baku yang wajar, dengan satu selisih kasir yang perlu dicek.",
    tip: "Cocokkan selisih kasir dengan struk dan catatan pembayaran.",
  },
] as const;

interface RecapResponse {
  recap: DailyRecap;
}

const wait = (duration: number) =>
  new Promise((resolve) => window.setTimeout(resolve, duration));

function getApiError(payload: unknown): string {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }

  return "Permintaan gagal. Silakan coba lagi.";
}

export default function DashboardPage() {
  const [rawInput, setRawInput] = useState(SAMPLE_INPUT);
  const [items, setItems] = useState<TransactionItem[]>(INITIAL_ITEMS);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [recapId, setRecapId] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [actionableTip, setActionableTip] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totals = useMemo(
    () =>
      items.reduce(
        (result, item) => {
          if (item.type === "income") {
            result.income += item.amount;
          } else {
            result.expense += item.amount;
          }
          return result;
        },
        { income: 0, expense: 0 },
      ),
    [items],
  );

  const flaggedCount = items.filter((item) => item.needs_review).length;

  function updateItem(
    id: string,
    patch: Partial<
      Pick<
        TransactionItem,
        "description" | "type" | "amount" | "category" | "needs_review"
      >
    >,
  ) {
    setIsApproved(false);
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              is_verified_by_user: true,
              ...(patch.category
                ? { needs_review: false, review_reason: null }
                : {}),
            }
          : item,
      ),
    );
  }

  function addItem() {
    setIsApproved(false);
    setItems((currentItems) => [
      ...currentItems,
      {
        id: `tx-${Date.now()}`,
        recap_id: "demo-recap",
        description: "Transaksi baru",
        type: "expense",
        amount: 0,
        category: "Lain-lain (Perlu Cek)",
        ai_suggested_category: null,
        confidence: 0,
        needs_review: true,
        review_reason: "Nominal dan kategori masih perlu diperiksa.",
        is_verified_by_user: false,
        created_at: new Date().toISOString(),
      },
    ]);
  }

  function removeItem(id: string) {
    setIsApproved(false);
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    );
  }

  async function analyzeInput(rawInputOverride?: string) {
    setErrorMessage(null);
    setIsAnalyzing(true);
    setAnalysisStep(1);

    const request = fetch("/api/rekap/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawInput: rawInputOverride ?? rawInput }),
    });

    try {
      await wait(450);
      setAnalysisStep(2);
      await wait(450);
      setAnalysisStep(3);

      const response = await request;
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getApiError(payload));
      }

      const recap = (payload as RecapResponse).recap;
      setItems(recap.items ?? []);
      setRecapId(recap.id);
      setSummaryText(recap.ai_summary);
      setActionableTip(recap.ai_tip);
      setIsApproved(recap.status === "approved");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Analisis gagal. Silakan coba lagi.",
      );
    } finally {
      setIsAnalyzing(false);
      setAnalysisStep(0);
    }
  }

  function loadExample() {
    setRawInput(SAMPLE_INPUT);
    setItems(INITIAL_ITEMS);
    setIsApproved(false);
    setRecapId(null);
    setSummaryText(null);
    setActionableTip(null);
    setErrorMessage(null);
  }

  function loadPreset(presetInput: string) {
    const preset = PRESET_SCENARIOS.find(
      (scenario) => scenario.input === presetInput,
    );

    if (!preset) {
      setErrorMessage("Preset demo tidak ditemukan.");
      return;
    }

    setRawInput(presetInput);
    setItems([...preset.items]);
    setIsApproved(false);
    setRecapId(null);
    setSummaryText(preset.summary);
    setActionableTip(preset.tip);
    setErrorMessage(null);
  }

  async function approveRecap() {
    if (!recapId) {
      setErrorMessage(
        "Analisis dan simpan rekap terlebih dahulu sebelum menyetujui.",
      );
      return;
    }

    setErrorMessage(null);
    setIsApproving(true);

    try {
      const response = await fetch("/api/rekap/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recapId, items }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getApiError(payload));
      }

      const recap = (payload as RecapResponse).recap;
      setItems(recap.items ?? []);
      setRecapId(recap.id);
      setSummaryText(recap.ai_summary);
      setActionableTip(recap.ai_tip);
      setIsApproved(recap.status === "approved");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Persetujuan gagal. Silakan coba lagi.",
      );
    } finally {
      setIsApproving(false);
    }
  }

  const categoryOptions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.category))) as CategoryType[],
    [items],
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNavigation />

      <main className="mx-auto max-w-[1440px] px-5 py-6 lg:px-8 lg:py-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-indigo-600">
              Workspace keuangan
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Rekap Kas Hari Ini
            </h1>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            Senin, 14 Desember 2026
          </p>
        </div>

        <SummaryCards
          income={totals.income}
          expense={totals.expense}
          flaggedCount={flaggedCount}
        />

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[5fr_7fr]">
          <div className="grid gap-5">
            <TransactionInputPanel
              rawInput={rawInput}
              setRawInput={setRawInput}
              onLoadExample={loadExample}
              onLoadPreset={loadPreset}
              onAnalyze={analyzeInput}
              isAnalyzing={isAnalyzing}
              analysisStep={analysisStep}
            />
            <AuditorInsightCard
              items={items}
              income={totals.income}
              expense={totals.expense}
              summaryText={summaryText}
              actionableTip={actionableTip}
            />
          </div>
          <ReviewTablePanel
            items={items}
            categoryOptions={categoryOptions}
            onUpdate={updateItem}
            onAdd={addItem}
            onRemove={removeItem}
            onApprove={approveRecap}
            isApproved={isApproved}
            isApproving={isApproving}
            canApprove={recapId !== null}
          />
        </div>
      </main>
    </div>
  );
}
