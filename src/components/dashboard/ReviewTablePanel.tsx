import type {
  CategoryType,
  TransactionItem,
  TransactionType,
} from "@/src/lib/types/transaction";

interface ReviewTablePanelProps {
  items: TransactionItem[];
  categoryOptions: CategoryType[];
  onUpdate: (
    id: string,
    patch: Partial<
      Pick<
        TransactionItem,
        "description" | "type" | "amount" | "category" | "needs_review"
      >
    >,
  ) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onApprove: () => void | Promise<void>;
  isApproved: boolean;
  isApproving: boolean;
  canApprove: boolean;
}

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export function ReviewTablePanel({
  items,
  categoryOptions,
  onUpdate,
  onAdd,
  onRemove,
  onApprove,
  isApproved,
  isApproving,
  canApprove,
}: ReviewTablePanelProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <p className="text-lg font-semibold text-slate-900">
            Tinjau Transaksi
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Edit kategori atau nominal; angka atas akan dihitung ulang.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="h-10 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          + Tambah Baris
        </button>
      </div>

      <div className="max-h-[470px] overflow-auto">
        <table className="w-full min-w-[920px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50/95 text-left text-xs font-medium text-slate-500 backdrop-blur">
            <tr>
              <th className="w-[34%] px-5 py-3">Keterangan</th>
              <th className="min-w-[135px] px-3 py-3">Tipe</th>
              <th className="min-w-[185px] px-3 py-3">Kategori</th>
              <th className="w-[18%] px-3 py-3">Nominal</th>
              <th className="w-[10%] px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={item.id}
                className={`border-t border-slate-100 ${
                  item.needs_review
                    ? "bg-amber-50"
                    : "bg-white hover:bg-slate-50/60"
                }`}
              >
                <td
                  className={`px-5 py-3 ${
                    item.needs_review ? "border-l-4 border-l-amber-400" : ""
                  }`}
                >
                  <input
                    value={item.description}
                    onChange={(event) =>
                      onUpdate(item.id, { description: event.target.value })
                    }
                    className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none focus:text-indigo-700"
                  />
                  <div className="mt-1.5 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        item.is_verified_by_user
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-violet-50 text-violet-700"
                      }`}
                    >
                      {item.is_verified_by_user ? "Terverifikasi" : "Usulan AI"}
                    </span>
                    {item.needs_review && (
                      <span className="text-xs font-medium text-amber-700">
                        Perlu dicek
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <select
                    value={item.type}
                    onChange={(event) =>
                      onUpdate(item.id, {
                        type: event.target.value as TransactionType,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400"
                  >
                    <option value="income">Pemasukan</option>
                    <option value="expense">Pengeluaran</option>
                  </select>
                </td>
                <td className="px-3 py-3">
                  <select
                    value={item.category}
                    onChange={(event) =>
                      onUpdate(item.id, {
                        category: event.target.value as CategoryType,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400"
                  >
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {item.needs_review && item.review_reason && (
                    <p className="mt-1.5 max-w-[180px] text-xs leading-5 text-amber-700">
                      {item.review_reason}
                    </p>
                  )}
                </td>
                <td className="px-3 py-3">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={item.amount}
                      onChange={(event) =>
                        onUpdate(item.id, {
                          amount: Math.max(0, Number(event.target.value)),
                        })
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-7 pr-2 text-right text-sm font-medium tabular-nums text-slate-800 outline-none focus:border-indigo-400"
                    />
                  </div>
                  <p className="mt-1 text-right text-xs tabular-nums text-slate-500">
                    {formatRupiah(item.amount)}
                  </p>
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Hapus ${item.description}`}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="size-4"
                    >
                      <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="sticky bottom-0 flex items-center justify-between border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur">
        <div>
          <p className="text-xs font-medium text-slate-500">Status rekap</p>
          <p
            className={`mt-1 text-sm font-semibold ${
              isApproved ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {isApproved ? "Rekap dikunci" : "Menunggu persetujuan"}
          </p>
        </div>
        <button
          type="button"
          onClick={onApprove}
          disabled={
            isApproved ||
            isApproving ||
            !canApprove ||
            items.length === 0
          }
          className="h-11 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isApproving
            ? "Menyimpan..."
            : isApproved
              ? "Sudah Disetujui"
              : "Setujui & Kunci Rekap"}
        </button>
      </footer>
    </section>
  );
}
