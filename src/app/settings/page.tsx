import { TopNavigation } from "@/src/components/navigation/TopNavigation";

const categories = [
  "Penjualan Produk",
  "Bahan Baku",
  "Operasional & Utilitas",
  "Prive / Pribadi",
  "Lain-lain (Perlu Cek)",
];

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNavigation />
      <main className="mx-auto max-w-[1600px] px-4 pb-24 pt-20 sm:px-6 lg:px-8 lg:pb-8 lg:pl-72 lg:pt-24">
        <div className="mb-6">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Konfigurasi aplikasi
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pengaturan
          </h1>
          <p className="mt-1 text-base leading-relaxed text-slate-500">
            Sesuaikan profil usaha, kategori kas, dan ambang batas pemeriksaan.
          </p>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <p className="text-lg font-semibold text-slate-900">Profil Usaha</p>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Nama usaha
                <input
                  value="Kedai Kopi Nusantara"
                  readOnly
                  className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800"
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Jenis usaha
                <input
                  value="Kedai kopi & makanan ringan"
                  readOnly
                  className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800"
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <p className="text-lg font-semibold text-slate-900">Ambang Perlu Dicek</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Transaksi yang melewati batas nominal otomatis ditandai untuk tinjauan.
            </p>
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold text-amber-700">Ambang nominal</p>
              <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">
                Rp 1.000.000
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-2">
            <p className="text-lg font-semibold text-slate-900">Daftar Kategori Kas</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <div
                  key={category}
                  className="flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700"
                >
                  {category}
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
