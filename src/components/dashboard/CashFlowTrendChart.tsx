"use client";

import { useMemo, useState } from "react";

type Range = 7 | 14 | 30;

interface TrendPoint {
  date: string;
  shortDate: string;
  income: number;
  expense: number;
}

const RANGE_OPTIONS: Range[] = [7, 14, 30];

const TREND_DATA: TrendPoint[] = Array.from({ length: 30 }, (_, index) => {
  const date = new Date("2026-12-14T12:00:00+07:00");
  date.setDate(date.getDate() - (29 - index));
  const income =
    1_080_000 +
    ((index * 173_000) % 1_420_000) +
    (index % 4 === 0 ? 310_000 : 0);
  const expense =
    560_000 +
    ((index * 97_000) % 920_000) +
    (index % 5 === 0 ? 180_000 : 0);

  return {
    date: date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    shortDate: date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    }),
    income,
    expense,
  };
});

const formatCompactRupiah = (value: number) => {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `Rp ${Number.isInteger(millions) ? millions : millions.toFixed(1)}jt`;
  }
  return `Rp ${Math.round(value / 1_000)}rb`;
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export function CashFlowTrendChart({ compact = false }: { compact?: boolean }) {
  const [range, setRange] = useState<Range>(7);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const data = TREND_DATA.slice(-range);

  const chart = useMemo(() => {
    const width = 720;
    const height = compact ? 220 : 300;
    const padding = { top: 16, right: 14, bottom: 38, left: 64 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const maxValue =
      Math.ceil(
        Math.max(...data.flatMap((point) => [point.income, point.expense])) /
          500_000,
      ) * 500_000;

    const points = data.map((point, index) => ({
      ...point,
      x:
        padding.left +
        (data.length === 1 ? plotWidth / 2 : (index / (data.length - 1)) * plotWidth),
      incomeY: padding.top + plotHeight - (point.income / maxValue) * plotHeight,
      expenseY:
        padding.top + plotHeight - (point.expense / maxValue) * plotHeight,
    }));

    const incomePath = points
      .map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.incomeY}`,
      )
      .join(" ");
    const expensePath = points
      .map((point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.expenseY}`,
      )
      .join(" ");
    const areaPath = `${incomePath} L ${points.at(-1)?.x ?? padding.left} ${
      padding.top + plotHeight
    } L ${points[0]?.x ?? padding.left} ${padding.top + plotHeight} Z`;

    return {
      width,
      height,
      padding,
      plotWidth,
      plotHeight,
      maxValue,
      points,
      incomePath,
      expensePath,
      areaPath,
    };
  }, [compact, data]);

  const activePoint =
    activeIndex !== null ? chart.points[activeIndex] : undefined;
  const labelStep = range === 30 ? 5 : range === 14 ? 2 : 1;

  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
      aria-label="Grafik tren arus kas"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-slate-900">
            Pergerakan Arus Kas
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pemasukan dan pengeluaran harian
          </p>
        </div>
        {!compact && (
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  setRange(option);
                  setActiveIndex(null);
                }}
                className={`min-h-8 rounded-md px-3 text-xs font-semibold transition ${
                  range === option
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {option} Hari
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-5 text-xs font-medium">
        <span className="flex items-center gap-2 text-slate-600">
          <span className="size-2 rounded-full bg-emerald-500" />
          Pemasukan
        </span>
        <span className="flex items-center gap-2 text-slate-600">
          <span className="size-2 rounded-full bg-rose-500" />
          Pengeluaran
        </span>
      </div>

      <div className="relative mt-3">
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label={`Grafik arus kas ${range} hari`}
          className="h-auto w-full overflow-visible"
          onPointerLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id={`incomeArea-${compact}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((line) => {
            const y =
              chart.padding.top +
              (line / 4) * chart.plotHeight;
            const value = chart.maxValue - (line / 4) * chart.maxValue;
            return (
              <g key={line}>
                <line
                  x1={chart.padding.left}
                  x2={chart.width - chart.padding.right}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 5"
                />
                <text
                  x={chart.padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="12"
                >
                  {formatCompactRupiah(value)}
                </text>
              </g>
            );
          })}

          <path
            d={chart.areaPath}
            fill={`url(#incomeArea-${compact})`}
          />
          <path
            d={chart.incomePath}
            fill="none"
            stroke="#10B981"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={chart.expensePath}
            fill="none"
            stroke="#F43F5E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chart.points.map((point, index) => (
            <g key={point.date}>
              {index % labelStep === 0 && (
                <text
                  x={point.x}
                  y={chart.height - 10}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="12"
                >
                  {point.shortDate}
                </text>
              )}
              <circle
                cx={point.x}
                cy={point.incomeY}
                r="10"
                fill="transparent"
                onPointerEnter={() => setActiveIndex(index)}
              />
              {activeIndex === index && (
                <>
                  <line
                    x1={point.x}
                    x2={point.x}
                    y1={chart.padding.top}
                    y2={chart.padding.top + chart.plotHeight}
                    stroke="#94A3B8"
                    strokeDasharray="3 4"
                  />
                  <circle
                    cx={point.x}
                    cy={point.incomeY}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#10B981"
                    strokeWidth="3"
                  />
                  <circle
                    cx={point.x}
                    cy={point.expenseY}
                    r="4"
                    fill="#FFFFFF"
                    stroke="#F43F5E"
                    strokeWidth="2.5"
                  />
                </>
              )}
            </g>
          ))}
        </svg>

        {activePoint && (
          <div
            className="pointer-events-none absolute z-10 min-w-52 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
            style={{
              left: `${Math.min(
                82,
                Math.max(5, (activePoint.x / chart.width) * 100),
              )}%`,
              top: "12%",
              transform: "translateX(-50%)",
            }}
          >
            <p className="text-xs font-semibold text-slate-900">
              {activePoint.date}
            </p>
            <div className="mt-2 space-y-1 text-xs">
              <p className="flex justify-between gap-4 text-slate-500">
                Pemasukan
                <strong className="tabular-nums text-emerald-700">
                  {formatRupiah(activePoint.income)}
                </strong>
              </p>
              <p className="flex justify-between gap-4 text-slate-500">
                Pengeluaran
                <strong className="tabular-nums text-rose-700">
                  {formatRupiah(activePoint.expense)}
                </strong>
              </p>
              <p className="flex justify-between gap-4 border-t border-slate-100 pt-1 text-slate-500">
                Selisih
                <strong className="tabular-nums text-indigo-700">
                  {formatRupiah(activePoint.income - activePoint.expense)}
                </strong>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
