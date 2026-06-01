"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/hooks";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, status, token } = useAppSelector((s) => s.auth);
  const router = useRouter();

  useEffect(() => {
    if (status === "succeeded" && !user && !token) {
      router.replace("/login");
    }
    if (status === "failed") {
      router.replace("/login");
    }
  }, [status, user, token, router]);

  if (status === "loading" || status === "idle") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-navy-200 border-t-emerald-500 animate-spin" />
          <p className="text-sm text-navy-600">Loading workspace…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
