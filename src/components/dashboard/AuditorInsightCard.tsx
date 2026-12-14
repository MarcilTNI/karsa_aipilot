import type {
  CategoryType,
  TransactionItem,
} from "@/src/lib/types/transaction";
import { CashFlowTrendChart } from "@/src/components/dashboard/CashFlowTrendChart";

interface AuditorInsightCardProps {
  items: TransactionItem[];
  income: number;
  expense: number;
  summaryText?: string | null;
  actionableTip?: string | null;
}

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const categoryColors: Partial<Record<CategoryType, string>> = {
  "Penjualan Produk": "bg-indigo-500",
  "Jasa / Layanan": "bg-violet-500",
  "Pemasukan Lainnya": "bg-cyan-500",
  "Bahan Baku": "bg-amber-500",
  "Operasional & Utilitas": "bg-rose-500",
  "Kemasan & Perlengkapan": "bg-orange-500",
  "Gaji / Upah": "bg-blue-500",
  "Prive / Pribadi": "bg-fuchsia-500",
  "Lain-lain (Perlu Cek)": "bg-slate-500",
};

export function AuditorInsightCard({
  items,
  income,
  expense,
  summaryText,
  actionableTip,
}: AuditorInsightCardProps) {
  const categoryTotals = items.reduce<Partial<Record<CategoryType, number>>>(
    (totals, item) => {
      totals[item.category] = (totals[item.category] ?? 0) + item.amount;
      return totals;
    },
    {},
  );
  const categoryEntries = Object.entries(categoryTotals)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 5) as [CategoryType, number][];
  const categorySum = categoryEntries.reduce(
    (sum, [, amount]) => sum + amount,
    0,
  );
  const warnings = items.filter((item) => item.needs_review);
  const net = income - expense;

  return (
    <section className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50/80 to-white p-5 shadow-xs">
      <div className="flex items-center gap-2">
        <div className="grid size-8 place-items-center rounded-lg bg-violet-600 text-sm font-bold text-white">
          AI
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900">
            Catatan Auditor AI
          </p>
          <p className="text-xs text-slate-500">
            Ringkasan berdasarkan data terstruktur
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-violet-100 bg-white/80 p-4">
        <p className="text-[15px] leading-relaxed text-slate-700">
          {summaryText ?? (
            <>
              Pemasukan hari ini sebesar{" "}
              <strong className="tabular-nums text-slate-900">
                {formatRupiah(income)}
              </strong>
              , dengan kas bersih{" "}
              <strong className="tabular-nums text-emerald-700">
                {formatRupiah(net)}
              </strong>
              . Pengeluaran tercatat {formatRupiah(expense)}.
            </>
          )}
        </p>
      </div>

      {actionableTip && (
        <p className="mt-3 rounded-xl bg-violet-50 px-4 py-3 text-xs leading-5 text-violet-800">
          <strong>Tip tindakan:</strong> {actionableTip}
        </p>
      )}

      <div className="mt-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Proporsi kategori
        </p>
        <div className="space-y-3">
          {categoryEntries.map(([category, amount]) => (
            <div key={category}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="flex min-w-0 items-center gap-2 font-medium text-slate-600">
                  <span
                    className={`size-2 shrink-0 rounded-full ${categoryColors[category]}`}
                  />
                  <span className="truncate">{category}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-700">
                  {formatRupiah(amount)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${categoryColors[category]}`}
                  style={{
                    width: `${categorySum ? (amount / categorySum) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="mt-4 border-t border-violet-100 pt-4">
          <p className="mb-2 text-xs font-semibold text-amber-700">
            Peringatan perlu dicek
          </p>
          <div className="space-y-2">
            {warnings.map((item) => (
              <div
                key={item.id}
                className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900"
              >
                <span className="mt-0.5 text-amber-600">!</span>
                <span>{item.review_reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5">
        <CashFlowTrendChart compact />
      </div>
    </section>
  );
}
