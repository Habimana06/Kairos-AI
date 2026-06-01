"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { api } from "@/lib/api";
import type { AuditLog } from "@/lib/types";

export default function AuditPage() {
  const [items, setItems] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get<AuditLog[]>("/api/audit-logs");
        if (!cancelled) setItems(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardShell title="Audit logs">
      <p className="text-sm text-navy-600">
        Immutable trail of screenings, uploads, exports, and settings changes.
      </p>
      {loading ? (
        <p className="text-sm text-navy-500">Loading…</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
          <table className="min-w-full text-sm">
            <thead className="bg-navy-50 text-left text-xs font-semibold uppercase text-navy-600">
              <tr>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Description</th>
              </tr>
            </thead>
            <tbody>
              {items.map((log) => (
                <tr key={log._id} className="border-t border-navy-100">
                  <td className="px-4 py-3 text-navy-600 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-navy-900">{log.actionType}</td>
                  <td className="px-4 py-3 text-navy-700">{log.description}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-navy-500">
                    No audit entries yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
