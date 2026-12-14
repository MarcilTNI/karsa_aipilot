"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { href: "/", label: "Workspace Hari Ini" },
  { href: "/history", label: "Riwayat Rekap" },
];

export function TopNavigation() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
          aria-label="KasPilot AI - Workspace Hari Ini"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
            KP
          </span>
          <span className="hidden sm:block">
            <span className="block text-base font-semibold tracking-tight text-slate-900">
              KasPilot AI
            </span>
            <span className="block text-xs text-slate-500">
              Rekap kas harian yang lebih cepat
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 lg:flex">
          <span className="size-1.5 rounded-full bg-violet-500" />
          AI Agent + Human Review
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs font-medium"
        >
          {navigationItems.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-md px-2.5 py-2 text-center transition sm:px-3 ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
