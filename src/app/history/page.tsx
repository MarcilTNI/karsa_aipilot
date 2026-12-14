"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { TopNavigation } from "@/src/components/navigation/TopNavigation";
import { supabase } from "@/src/lib/supabase/client";
import type {
  AuditorWarning,
  DailyRecap,
  TransactionItem,
} from "@/src/lib/types/transaction";

type RecapRow = Omit<DailyRecap, "items" | "ai_warnings"> & {
  ai_warnings: AuditorWarning[];
  transaction_items: TransactionItem[];
};

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function normalizeRecap(row: RecapRow): DailyRecap {
  return {
    ...row,
    total_income: Number(row.total_income),
    total_expense: Number(row.total_expense),
    net_cashflow: Number(row.net_cashflow),
    items: row.transaction_items ?? [],
  };
}

export default function HistoryPage() {
  const [recaps, setRecaps] = useState<DailyRecap[]>([]);
  const [selectedRecap, setSelectedRecap] = useState<DailyRecap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchApprovedRecaps = useCallback(async () => {
    if (!supabase) {
      return {
        error:
          "Konfigurasi Supabase belum tersedia. Hubungi administrator aplikasi.",
        recaps: [],
      };
    }

    const { data, error } = await supabase
      .from("daily_recaps")
      .select("*, transaction_items(*)")
      .eq("status", "approved")
      .order("recap_date", { ascending: false })
      .order("created_at", { ascending: false });

    return {
      error:
        error?.message ||
        (error ? "Riwayat rekap gagal dimuat. Silakan coba lagi." : null),
      recaps: ((data ?? []) as RecapRow[]).map((row) => normalizeRecap(row)),
    };
  }, []);

  const loadRecaps = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    const result = await fetchApprovedRecaps();
    setErrorMessage(result.error);
    setRecaps(result.error ? [] : result.recaps);
    setIsLoading(false);
  }, [fetchApprovedRecaps]);

  useEffect(() => {
    let isActive = true;

    void fetchApprovedRecaps().then((result) => {
      if (!isActive) return;
      setErrorMessage(result.error);
      setRecaps(result.error ? [] : result.recaps);
      setIsLoading(false);
    });

    return () => {
      isActive = false;
    };
  }, [fetchApprovedRecaps]);

  useEffect(() => {
    if (!selectedRecap) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedRecap(null);
    }

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [selectedRecap]);

  const totals = useMemo(
    () =>
      recaps.reduce(
        (result, recap) => {
          result.income += recap.total_income;
          result.expense += recap.total_expense;
          result.net += recap.net_cashflow;
          return result;
        },
        { income: 0, expense: 0, net: 0 },
      ),
    [recaps],
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNavigation />

      <main className="mx-auto max-w-[1440px] px-5 py-6 lg:px-8 lg:py-8">
        <div className="mb-5">
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.16em] text-indigo-600">
            Arsip keuangan
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Riwayat Rekap
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan rekap harian yang sudah disetujui dan dikunci.
          </p>
        </div>

        {isLoading ? (
          <HistoryLoading />
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
          >
            <p className="font-semibold">Riwayat belum dapat dimuat</p>
            <p className="mt-1">{errorMessage}</p>
            <button
              type="button"
              onClick={() => void loadRecaps()}
              className="mt-4 rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white transition hover:bg-rose-700"
            >
              Coba Lagi
            </button>
          </div>
        ) : recaps.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-xl">
              ◌
            </div>
            <p className="mt-4 font-semibold text-slate-900">
              Belum ada rekap yang disetujui
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Setujui rekap di Workspace Hari Ini agar muncul di sini.
            </p>
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-3">
              <SummaryTile
                label="Total Pemasukan"
                value={totals.income}
                tone="emerald"
              />
              <SummaryTile
                label="Total Pengeluaran"
                value={totals.expense}
                tone="rose"
              />
              <SummaryTile
                label="Selisih Kas"
                value={totals.net}
                tone="indigo"
              />
            </section>

            <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="border-b border-slate-100 px-5 py-4">
                <p className="text-base font-semibold text-slate-900">
                  Rekap disetujui
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {recaps.length} tanggal tersedia
                </p>
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Tanggal</th>
                      <th className="px-5 py-3 font-medium">Pemasukan</th>
                      <th className="px-5 py-3 font-medium">Pengeluaran</th>
                      <th className="px-5 py-3 font-medium">Selisih Kas</th>
                      <th className="px-5 py-3 font-medium">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recaps.map((recap) => (
                      <tr key={recap.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {formatDate(recap.recap_date)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {recap.business_name}
                          </p>
                        </td>
                        <td className="px-5 py-4 tabular-nums text-emerald-700">
                          {formatCurrency(recap.total_income)}
                        </td>
                        <td className="px-5 py-4 tabular-nums text-rose-700">
                          {formatCurrency(recap.total_expense)}
                        </td>
                        <td className="px-5 py-4 tabular-nums font-semibold text-slate-900">
                          {formatCurrency(recap.net_cashflow)}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedRecap(recap)}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:border-indigo-200 hover:bg-indigo-50"
                          >
                            Lihat Item
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-slate-100 md:hidden">
                {recaps.map((recap) => (
                  <button
                    key={recap.id}
                    type="button"
                    onClick={() => setSelectedRecap(recap)}
                    className="w-full p-5 text-left transition hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {formatDate(recap.recap_date)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {recap.business_name}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Disetujui
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-slate-500">Pemasukan</p>
                        <p className="mt-1 tabular-nums font-semibold text-emerald-700">
                          {formatCurrency(recap.total_income)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Pengeluaran</p>
                        <p className="mt-1 tabular-nums font-semibold text-rose-700">
                          {formatCurrency(recap.total_expense)}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs font-semibold text-indigo-700">
                      Lihat detail transaksi →
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      {selectedRecap && (
        <RecapDetailPanel
          recap={selectedRecap}
          onClose={() => setSelectedRecap(null)}
        />
      )}
    </div>
  );
}

function SummaryTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "rose" | "indigo";
}) {
  const toneClasses = {
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
    indigo: "bg-indigo-50 text-indigo-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={`mt-3 inline-block rounded-lg px-3 py-2 text-xl font-bold tabular-nums ${toneClasses[tone]}`}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}

function HistoryLoading() {
  return (
    <section
      aria-label="Memuat riwayat rekap"
      className="space-y-4"
      aria-busy="true"
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
    </section>
  );
}

function RecapDetailPanel({
  recap,
  onClose,
}: {
  recap: DailyRecap;
  onClose: () => void;
}) {
  const items = recap.items ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recap-detail-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-emerald-700">
              Rekap Disetujui
            </p>
            <h2
              id="recap-detail-title"
              className="mt-1 text-lg font-semibold text-slate-900"
            >
              {formatDate(recap.recap_date)}
            </h2>
            <p className="mt-1 text-xs text-slate-500">{recap.business_name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail rekap"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-200 text-lg text-slate-500 transition hover:bg-slate-50"
          >
            ×
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <DetailMetric label="Pemasukan" value={recap.total_income} tone="emerald" />
            <DetailMetric label="Pengeluaran" value={recap.total_expense} tone="rose" />
            <DetailMetric label="Selisih" value={recap.net_cashflow} tone="indigo" />
          </div>

          {recap.ai_summary && (
            <div className="mt-5 rounded-xl border border-violet-100 bg-violet-50 p-4">
              <p className="text-xs font-semibold text-violet-700">Ringkasan AI</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {recap.ai_summary}
              </p>
            </div>
          )}

          <div className="mt-5">
            <p className="text-sm font-semibold text-slate-900">
              Item transaksi disetujui
            </p>
            <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {item.description}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{item.category}</p>
                  </div>
                  <p
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      item.type === "income" ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {item.type === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function DetailMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "rose" | "indigo";
}) {
  const toneClasses = {
    emerald: "text-emerald-700",
    rose: "text-rose-700",
    indigo: "text-indigo-700",
  };

  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-sm font-semibold tabular-nums ${toneClasses[tone]}`}>
        {formatCurrency(value)}
      </p>
    </div>
  );
}
