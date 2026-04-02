"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Bot,
  Star,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/venues", label: "Venues", icon: Building2 },
  { href: "/scraper", label: "Scraper", icon: Bot },
  { href: "/reviews", label: "Reviews", icon: Star },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  function handleLogout() {
    sessionStorage.removeItem("boki_admin_key");
    window.location.href = "/login";
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-[#0E0F52] select-none">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-[#1035E6]">
          <span className="text-[11px] font-bold tracking-widest text-white">
            BK
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] font-semibold text-white tracking-wide">
            BOKI
          </span>
          <span className="text-[10px] text-white/40 tracking-widest uppercase">
            Admin
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-0.5 px-3 py-4 overflow-y-auto">
        <p className="mb-2 px-2 text-[10px] font-semibold tracking-widest text-white/30 uppercase">
          Navigation
        </p>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-[#1035E6] text-white shadow-lg shadow-[#1035E6]/30"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              {/* Active left-bar indicator */}
              {isActive && (
                <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-white opacity-60" />
              )}
              <Icon
                className={cn(
                  "size-[18px] shrink-0 transition-colors",
                  isActive ? "text-white" : "text-white/50 group-hover:text-white"
                )}
              />
              <span>{label}</span>
              {isActive && (
                <ChevronRight className="ml-auto size-3.5 text-white/60" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/50 transition-all hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-[18px] shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
