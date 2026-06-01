"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { toggleSidebar } from "@/lib/slices/uiSlice";

export function Navbar({ title }: { title: string }) {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-navy-100 bg-white/80 backdrop-blur-md px-4 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy-100 text-navy-800"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-navy-900 truncate">{title}</h1>
          <p className="text-xs text-navy-500 truncate hidden sm:block">
            AI recommends — you decide
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden sm:inline text-xs text-navy-500 max-w-[160px] truncate">
          {user?.organization || "Your organization"}
        </span>
        <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-semibold border border-emerald-200">
          {(user?.name || "R").slice(0, 1).toUpperCase()}
        </div>
        <Link
          href="/dashboard/settings"
          className="hidden sm:inline text-sm font-medium text-navy-700 hover:text-emerald-600"
        >
          Settings
        </Link>
      </div>
    </header>
  );
}
