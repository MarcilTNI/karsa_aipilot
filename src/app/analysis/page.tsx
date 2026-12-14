import { CashFlowTrendChart } from "@/src/components/dashboard/CashFlowTrendChart";
import { TopNavigation } from "@/src/components/navigation/TopNavigation";

const categoryDistribution = [
  { label: "Penjualan Produk", value: 68, amount: "Rp 8.2jt", tone: "bg-indigo-500" },
  { label: "Bahan Baku", value: 18, amount: "Rp 2.1jt", tone: "bg-amber-500" },
  { label: "Operasional", value: 9, amount: "Rp 1.1jt", tone: "bg-rose-500" },
  { label: "Lain-lain", value: 5, amount: "Rp 620rb", tone: "bg-slate-400" },
];

export default function AnalysisPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNavigation />
      <main className="mx-auto max-w-[1600px] px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:pb-8 lg:pl-72 lg:pt-24">
        <div className="mb-6">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Insight keuangan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analisis & Tren Kas
          </h1>
          <p className="mt-1 text-base leading-relaxed text-slate-500">
            Pantau pergerakan pemasukan, pengeluaran, dan distribusi kategori.
          </p>
        </div>

        <CashFlowTrendChart />

        <section className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <p className="text-lg font-semibold text-slate-900">
              Distribusi Kategori
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Proporsi pengeluaran berdasarkan kategori
            </p>
            <div className="mt-5 space-y-4">
              {categoryDistribution.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-600">
                      <span className={`size-2 rounded-full ${item.tone}`} />
                      {item.label}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {item.amount}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.tone}`}
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:p-6">
            <p className="text-lg font-semibold text-indigo-900">
              Ringkasan Tren
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-700">
              Pemasukan berada di atas pengeluaran pada sebagian besar hari
              terakhir. Perhatikan lonjakan pengeluaran pada hari dengan
              pembelian bahan baku besar.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Rata-rata masuk</p>
                <p className="mt-2 text-xl font-bold tabular-nums text-emerald-700">
                  Rp 1,9jt
                </p>
              </div>
              <div className="rounded-xl bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Rata-rata keluar</p>
                <p className="mt-2 text-xl font-bold tabular-nums text-rose-700">
                  Rp 1,1jt
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
