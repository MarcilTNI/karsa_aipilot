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
      accent: "bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    },
    {
      label: "Pengeluaran Hari Ini",
      value: formatRupiah(expense),
      detail: "Total transaksi keluar",
      accent: "bg-rose-50 text-rose-700",
      dot: "bg-rose-500",
    },
    {
      label: "Selisih Kas",
      value: formatRupiah(net),
      detail: net >= 0 ? "Kas bersih positif" : "Kas bersih negatif",
      accent:
        net >= 0
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700",
      dot: net >= 0 ? "bg-emerald-500" : "bg-rose-500",
    },
    {
      label: "Item Perlu Dicek",
      value: String(flaggedCount),
      detail: flaggedCount ? "Perlu konfirmasi manusia" : "Semua item sudah jelas",
      accent: "bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan kas">
      {cards.map((card) => (
        <article
          key={card.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <span className={`size-2 rounded-full ${card.dot}`} />
          </div>
          <p
            className={`mt-4 text-2xl font-bold tracking-tight tabular-nums lg:text-3xl ${card.accent}`}
          >
            {card.value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{card.detail}</p>
        </article>
      ))}
    </section>
  );
}
