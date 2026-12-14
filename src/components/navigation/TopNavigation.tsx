"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { href: "/", label: "Workspace Hari Ini", icon: "workspace" },
  { href: "/analysis", label: "Analisis & Tren Kas", icon: "chart" },
  { href: "/history", label: "Riwayat Rekap", icon: "history" },
  { href: "/settings", label: "Pengaturan", icon: "settings" },
] as const;

function NavigationIcon({ icon }: { icon: (typeof navigationItems)[number]["icon"] }) {
  const paths = {
    workspace: "M4 5h16v14H4zM8 9h8M8 13h5",
    chart: "M4 19V9m5 10V5m5 14v-7m5 7V3",
    history: "M12 8v5l3 2M4 12a8 8 0 1 0 2.34-5.66L4 8m0-4v4h4",
    settings:
      "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6l-.1.1V24h-4v-.1l-.1-.1a1.7 1.7 0 0 0-1-.6 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 19a1.7 1.7 0 0 0-.6-1l-.1-.1H0v-4h.1l.1-.1a1.7 1.7 0 0 0 .6-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 5 8.6a1.7 1.7 0 0 0 1-.6l.1-.1V4h4v.1l.1.1a1.7 1.7 0 0 0 1 .6 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 15 9a1.7 1.7 0 0 0 1 .6l.1.1h4v4h-.1l-.1.1a1.7 1.7 0 0 0-.6 1Z",
  } as const;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
      aria-hidden="true"
    >
      <path d={paths[icon]} />
    </svg>
  );
}

export function TopNavigation() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <Link
          href="/"
          className="flex h-20 items-center gap-3 border-b border-slate-100 px-6"
          aria-label="KasPilot AI - Workspace Hari Ini"
        >
          <span className="grid size-11 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
            KP
          </span>
          <span>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              KasPilot AI
            </span>
            <span className="block text-xs font-medium text-slate-500">
              Asisten Kas UMKM
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="flex-1 px-4 py-6">
          <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Navigasi
          </p>
          <div className="mt-3 space-y-1.5">
            {navigationItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <NavigationIcon icon={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="m-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <p className="text-xs font-semibold text-indigo-700">
            AI Agent + Human Review
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Setiap perubahan tetap melalui tinjauan pengguna.
          </p>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b border-slate-200 bg-white/95 backdrop-blur lg:left-64">
        <div className="flex h-full items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 lg:hidden"
            aria-label="KasPilot AI"
          >
            <span className="grid size-9 place-items-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              KP
            </span>
            <span className="text-sm font-bold text-slate-900">KasPilot AI</span>
          </Link>
          <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 lg:flex">
            <span className="size-2 rounded-full bg-emerald-500" />
            Hari aktif: Senin, 14 Desember 2026
          </div>
          <div className="ml-auto flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <span className="size-1.5 rounded-full bg-indigo-500" />
            AI Agent + Human Review
          </div>
        </div>
      </header>

      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-50 grid h-[68px] grid-cols-4 border-t border-slate-200 bg-white px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {navigationItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs font-semibold ${
                active ? "text-indigo-700" : "text-slate-500"
              }`}
            >
              <NavigationIcon icon={item.icon} />
              <span className="max-w-20 text-center leading-4">
                {item.label.replace("Workspace Hari Ini", "Workspace")
                  .replace("Analisis & Tren Kas", "Analisis")
                  .replace("Riwayat Rekap", "Riwayat")}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
