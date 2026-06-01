"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, LayoutDashboard, Briefcase, Users, Filter, BarChart3, GitCompare, ScrollText, Settings, Upload } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setSidebarOpen } from "@/lib/slices/uiSlice";

const links = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/jobs", label: "Jobs", icon: Briefcase },
  { href: "/dashboard/applicants", label: "Applicants", icon: Users },
  { href: "/dashboard/ingest", label: "Ingestion", icon: Upload },
  { href: "/dashboard/screening", label: "Screening", icon: Filter },
  { href: "/dashboard/results", label: "Results", icon: BarChart3 },
  { href: "/dashboard/compare", label: "Compare", icon: GitCompare },
  { href: "/dashboard/audit", label: "Audit logs", icon: ScrollText },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function MobileDrawer() {
  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const dispatch = useAppDispatch();
  const pathname = usePathname();

  if (!open) return null;

  return (
    <div className="lg:hidden fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-navy-950/40"
        aria-label="Close menu"
        onClick={() => dispatch(setSidebarOpen(false))}
      />
      <div className="absolute left-0 top-0 h-full w-[min(100%,280px)] bg-white shadow-card border-r border-navy-100 flex flex-col animate-fade-in">
        <div className="flex items-center justify-between p-4 border-b border-navy-100">
          <span className="font-semibold text-navy-900">Menu</span>
          <button
            type="button"
            onClick={() => dispatch(setSidebarOpen(false))}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-navy-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => dispatch(setSidebarOpen(false))}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                  active ? "bg-navy-900 text-white" : "text-navy-700 hover:bg-navy-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
