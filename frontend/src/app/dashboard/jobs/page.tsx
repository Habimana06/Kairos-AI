"use client";

import { useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJobs } from "@/lib/slices/jobsSlice";

export default function JobsListPage() {
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((s) => s.jobs.items);

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  return (
    <DashboardShell title="Jobs">
      <div className="flex justify-between items-center">
        <p className="text-sm text-navy-600">Manage roles candidates are matched against.</p>
        <Link
          href="/dashboard/jobs/new"
          className="rounded-xl bg-navy-900 text-white text-sm font-semibold px-4 py-2 hover:bg-navy-800"
        >
          Create job
        </Link>
      </div>
      <div className="grid gap-4">
        {jobs.map((j) => (
          <Link
            key={j._id}
            href={`/dashboard/jobs/${j._id}`}
            className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card hover:border-emerald-200 transition-colors"
          >
            <div className="flex justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-navy-900">{j.title}</h2>
                <p className="text-sm text-navy-600 mt-1 line-clamp-2">{j.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {j.skillsRequired.slice(0, 6).map((s) => (
                    <span
                      key={s}
                      className="text-xs font-medium rounded-full bg-navy-50 text-navy-800 px-2 py-0.5 border border-navy-100"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right text-xs text-navy-500 shrink-0">
                <p>{j.jobType}</p>
                <p className="mt-1">{j.location || "Any"}</p>
              </div>
            </div>
          </Link>
        ))}
        {jobs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-navy-200 p-10 text-center text-navy-600">
            No jobs yet.{" "}
            <Link href="/dashboard/jobs/new" className="text-emerald-700 font-semibold">
              Create your first job
            </Link>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
