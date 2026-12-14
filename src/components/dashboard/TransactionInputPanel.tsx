interface TransactionInputPanelProps {
  rawInput: string;
  setRawInput: (value: string) => void;
  onLoadExample: () => void;
  onAnalyze: () => Promise<void>;
  isAnalyzing: boolean;
  analysisStep: number;
}

const steps = [
  "Agen Parser membaca & mengelompokkan transaksi...",
  "Kalkulator menghitung total & selisih kas...",
  "Agen Auditor memeriksa kewajaran pos...",
];

export function TransactionInputPanel({
  rawInput,
  setRawInput,
  onLoadExample,
  onAnalyze,
  isAnalyzing,
  analysisStep,
}: TransactionInputPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-slate-900">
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
        rows={5}
        placeholder="Contoh: Jual kopi susu 45 gelas 675rb..."
        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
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
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Muat Contoh Data UMKM
        </button>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
        >
          {isAnalyzing ? "Menjalankan Agen..." : "Analisis dengan AI"}
        </button>
      </div>
    </section>
  );
}
