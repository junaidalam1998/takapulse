"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/calculators", label: "Compare & Plan" },
  { href: "/dashboard", label: "Watchlist" },
  { href: "/digest", label: "Daily Digest" },
  { href: "/calculators?tab=rates", label: "Rates" },
] as const;

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-slate-900">
          <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Activity className="size-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">TakaPulse</span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto text-sm">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/calculators"
                ? pathname === "/calculators"
                : pathname === link.href.split("?")[0] && link.href !== "/calculators?tab=rates";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 whitespace-nowrap text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                  active && "bg-emerald-50 text-emerald-700",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
