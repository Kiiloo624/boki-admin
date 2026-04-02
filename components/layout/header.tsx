"use client";

import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/venues": "Venues",
  "/venues/new": "Add Venue",
  "/scraper": "Scraper",
  "/reviews": "Reviews",
};

function getTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/venues/")) return "Venue Detail";
  return "Admin";
}

function getMaskedKey(): string {
  if (typeof window === "undefined") return "••••••••";
  const key = sessionStorage.getItem("boki_admin_key") ?? "";
  if (!key) return "Not signed in";
  return key.slice(0, 4) + "••••" + key.slice(-2);
}

export function Header() {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e8eaf0] bg-white/90 px-6 backdrop-blur-sm">
      <h1 className="text-[15px] font-semibold text-[#0E0F52] tracking-tight">
        {title}
      </h1>

      <div className="flex items-center gap-2 rounded-full border border-[#e8eaf0] bg-[#f8f9fa] px-3 py-1.5">
        <ShieldCheck className="size-3.5 text-[#1035E6]" />
        <span className="text-[11px] font-medium text-[#5e6278] tabular-nums">
          {getMaskedKey()}
        </span>
      </div>
    </header>
  );
}
