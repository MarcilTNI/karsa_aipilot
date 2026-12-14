interface SummaryCardsProps {
  income: number;
  expense: number;
  flaggedCount: number;
}

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export function SummaryCards({
  income,
  expense,
  flaggedCount,
}: SummaryCardsProps) {
  const net = income - expense;
  const cards = [
    {
      label: "Pemasukan Hari Ini",
      value: formatRupiah(income),
      detail: "Total transaksi masuk",
      tone: "emerald",
      change: "+12% vs kemarin",
      spark: "M2 27 L18 23 L34 25 L50 16 L66 19 L82 8",
    },
    {
      label: "Pengeluaran Hari Ini",
      value: formatRupiah(expense),
      detail: "Total transaksi keluar",
      tone: "rose",
      change: "-4% vs kemarin",
      spark: "M2 12 L18 16 L34 10 L50 19 L66 15 L82 24",
    },
    {
      label: "Selisih Kas",
      value: formatRupiah(net),
      detail: net >= 0 ? "Kas bersih positif" : "Kas bersih negatif",
      tone: net >= 0 ? "emerald" : "rose",
      change: net >= 0 ? "Kas positif" : "Kas negatif",
      spark: "M2 26 L18 20 L34 22 L50 14 L66 17 L82 7",
    },
    {
      label: "Item Perlu Dicek",
      value: String(flaggedCount),
      detail: flaggedCount ? "Perlu konfirmasi manusia" : "Semua item sudah jelas",
      tone: "amber",
      change: flaggedCount ? "Butuh tinjauan" : "Semua jelas",
      spark: "M2 25 L18 25 L34 18 L50 20 L66 10 L82 12",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan kas">
      {cards.map((card) => (
        <article
          key={card.label}
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-slate-600">{card.label}</p>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                card.tone === "emerald"
                  ? "bg-emerald-50 text-emerald-700"
                  : card.tone === "rose"
                    ? "bg-rose-50 text-rose-700"
                    : "bg-amber-50 text-amber-700"
              }`}
            >
              {card.change}
            </span>
          </div>
          <p className="mt-5 text-3xl font-extrabold tracking-tight tabular-nums text-slate-900">
            {card.value}
          </p>
          <div className="mt-3 flex items-end justify-between gap-3">
            <p className="text-xs font-medium text-slate-500">{card.detail}</p>
            <svg
              viewBox="0 0 84 34"
              fill="none"
              className="h-9 w-20"
              aria-hidden="true"
            >
              <path
                d={card.spark}
                stroke={
                  card.tone === "emerald"
                    ? "#10B981"
                    : card.tone === "rose"
                      ? "#F43F5E"
                      : "#F59E0B"
                }
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </article>
      ))}
    </section>
  );
}
