interface TransactionInputPanelProps {
  rawInput: string;
  setRawInput: (value: string) => void;
  onLoadExample: () => void;
  onLoadPreset: (rawInput: string) => void;
  onAnalyze: () => Promise<void>;
  isAnalyzing: boolean;
  analysisStep: number;
}

const steps = [
  "Agen Parser membaca & mengelompokkan transaksi...",
  "Kalkulator menghitung total & selisih kas...",
  "Agen Auditor memeriksa kewajaran pos...",
];

export const DEMO_PRESETS = [
  {
    label: "Kedai Kopi Ramai",
    input:
      "Hari ini jual 82 gelas kopi susu 1.230.000, jual 25 gelas teh 325.000, beli susu UHT dan gula 280.000, bayar listrik 175.000, beli es batu 35.000",
  },
  {
    label: "Toko Kelontong + Ada Pengeluaran Janggal",
    input:
      "Terima penjualan sembako 3.850.000, bayar belanja stok barang 2.100.000, bayar ongkir 180.000, transfer ke rekening pribadi 750.000, ambil tunai 2.500.000 tanpa keterangan",
  },
  {
    label: "Warung Makan Harian",
    input:
      "Penjualan nasi ayam dan minuman 2.450.000, beli ayam dan bahan dapur 980.000, beli gas 420.000, bayar kebersihan 75.000, kasir mencatat selisih 50.000",
  },
];

export function TransactionInputPanel({
  rawInput,
  setRawInput,
  onLoadExample,
  onLoadPreset,
  onAnalyze,
  isAnalyzing,
  analysisStep,
}: TransactionInputPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-slate-900">
            Catatan Transaksi Harian
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tulis transaksi bebas, lalu AI akan menyiapkannya untuk ditinjau.
          </p>
        </div>
        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
          AI Parser
        </span>
      </div>

      <textarea
        value={rawInput}
        onChange={(event) => setRawInput(event.target.value)}
        rows={7}
        placeholder="Contoh: Jual kopi susu 45 gelas 675rb..."
        className="min-h-[160px] w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] leading-relaxed text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
      />

      {isAnalyzing && (
        <div className="mt-3 rounded-xl border border-violet-100 bg-violet-50/70 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-violet-700">
            <span className="size-2 animate-pulse rounded-full bg-violet-500" />
            {steps[analysisStep - 1]}
          </div>
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1 flex-1 rounded-full ${
                  step <= analysisStep ? "bg-violet-500" : "bg-violet-200"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onLoadExample}
          className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Muat Contoh Data UMKM
        </button>
        <button
          type="button"
          onClick={() => void onAnalyze()}
          disabled={isAnalyzing}
          className="h-14 flex-1 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70 sm:h-11"
        >
          {isAnalyzing ? "Menjalankan Agen..." : "Analisis dengan AI"}
        </button>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-2 text-xs font-medium text-slate-500">
          Preset demo satu klik
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onLoadPreset(preset.input)}
              disabled={isAnalyzing}
              className="min-h-11 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-[13px] font-medium leading-5 text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-wait disabled:opacity-60"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
