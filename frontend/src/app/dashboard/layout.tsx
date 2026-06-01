"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { MobileDrawer } from "@/components/dashboard/MobileDrawer";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#f4f7fb] flex">
        <Sidebar />
        <MobileDrawer />
        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </div>
    </ProtectedRoute>
  );
}
