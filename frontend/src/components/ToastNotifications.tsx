"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { removeToast } from "@/lib/slices/uiSlice";

export function ToastNotifications() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timers = toasts.map((t) =>
      setTimeout(() => dispatch(removeToast(t.id)), 4500)
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dispatch]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-xl px-4 py-3 text-sm font-medium shadow-card border animate-fade-in ${
            t.kind === "success"
              ? "bg-white border-emerald-200 text-navy-900"
              : t.kind === "error"
                ? "bg-white border-red-200 text-red-800"
                : "bg-white border-navy-200 text-navy-900"
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
