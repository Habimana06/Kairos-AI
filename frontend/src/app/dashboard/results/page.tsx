"use client";

import { useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchScreenings } from "@/lib/slices/screeningSlice";

export default function ResultsListPage() {
  const dispatch = useAppDispatch();
  const list = useAppSelector((s) => s.screening.list);

  useEffect(() => {
    dispatch(fetchScreenings());
  }, [dispatch]);

  return (
    <DashboardShell title="Screening results">
      <p className="text-sm text-navy-600">
        Open a run to view rankings, export CSV, and apply recruiter overrides.
      </p>
      <div className="grid gap-3">
        {list.map((s) => (
          <Link
            key={s._id}
            href={`/dashboard/results/${s._id}`}
            className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card hover:border-emerald-200 flex justify-between gap-4"
          >
            <div>
              <p className="text-sm font-semibold text-navy-900">
                {(typeof s.jobId === "object" && s.jobId && "title" in s.jobId && s.jobId.title) ||
                  "Screening"}
              </p>
              <p className="text-xs text-navy-500 mt-1">
                {new Date(s.createdAt).toLocaleString()} · {s.shortlistedCount} shortlisted
                {s.usedFallback && " · fallback scoring"}
              </p>
            </div>
            <span className="text-sm font-semibold text-emerald-700">View →</span>
          </Link>
        ))}
        {list.length === 0 && (
          <p className="text-sm text-navy-500">No results yet. Run a screening first.</p>
        )}
      </div>
    </DashboardShell>
  );
}
