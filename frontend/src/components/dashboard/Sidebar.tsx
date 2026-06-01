"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  Filter,
  BarChart3,
  GitCompare,
  ScrollText,
  Settings,
  LogOut,
  Upload,
} from "lucide-react";
import { useAppDispatch } from "@/lib/hooks";
import { logout } from "@/lib/slices/authSlice";
import { useRouter } from "next/navigation";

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

export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const router = useRouter();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-navy-100 bg-white/90 backdrop-blur-sm min-h-screen sticky top-0">
      <div className="p-6 border-b border-navy-100">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-navy-900 text-white flex items-center justify-center font-bold text-sm">
            U
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-navy-500 font-semibold">
              Umurava
            </p>
            <p className="text-sm font-semibold text-navy-900">Talent Screen</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-navy-900 text-white shadow-card"
                  : "text-navy-700 hover:bg-navy-50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-navy-100">
        <button
          type="button"
          onClick={() => {
            dispatch(logout());
            router.push("/login");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-600 hover:bg-red-50 hover:text-red-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
