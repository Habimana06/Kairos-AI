"use client";

import { useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StatsCard } from "@/components/StatsCard";
import { Briefcase, Users, Filter, LineChart } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJobs } from "@/lib/slices/jobsSlice";
import { fetchApplicants } from "@/lib/slices/applicantsSlice";
import { fetchScreenings } from "@/lib/slices/screeningSlice";

export default function DashboardHomePage() {
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((s) => s.jobs.items);
  const applicants = useAppSelector((s) => s.applicants.items);
  const screenings = useAppSelector((s) => s.screening.list);

  useEffect(() => {
    dispatch(fetchJobs());
    dispatch(fetchApplicants());
    dispatch(fetchScreenings());
  }, [dispatch]);

  return (
    <DashboardShell title="Dashboard">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard label="Open jobs" value={jobs.length} icon={Briefcase} hint="Create roles to screen against" />
        <StatsCard label="Applicants" value={applicants.length} icon={Users} hint="Structured + external" />
        <StatsCard label="Screenings" value={screenings.length} icon={Filter} hint="Explainable AI runs" />
        <StatsCard
          label="Avg shortlist"
          value={screenings[0]?.shortlistedCount ?? "—"}
          icon={LineChart}
          hint="Top 10 / 20 toggle"
        />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-navy-900">Recent jobs</h2>
            <Link href="/dashboard/jobs/new" className="text-xs font-semibold text-emerald-700">
              New job
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {jobs.slice(0, 5).map((j) => (
              <li key={j._id} className="flex justify-between text-sm">
                <Link href={`/dashboard/jobs/${j._id}`} className="font-medium text-navy-900 hover:underline">
                  {j.title}
                </Link>
                <span className="text-navy-500 text-xs">{j.location || "Remote"}</span>
              </li>
            ))}
            {jobs.length === 0 && <p className="text-sm text-navy-500">No jobs yet.</p>}
          </ul>
        </div>
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-navy-900">Recent screenings</h2>
            <Link href="/dashboard/screening" className="text-xs font-semibold text-emerald-700">
              Run screening
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {screenings.slice(0, 5).map((s) => (
              <li key={s._id} className="flex justify-between text-sm">
                <Link
                  href={`/dashboard/results/${s._id}`}
                  className="font-medium text-navy-900 hover:underline truncate max-w-[60%]"
                >
                  {(typeof s.jobId === "object" && s.jobId && "title" in s.jobId && s.jobId.title) ||
                    "Screening"}
                </Link>
                <span className="text-navy-500 text-xs">
                  {new Date(s.createdAt).toLocaleDateString()}
                </span>
              </li>
            ))}
            {screenings.length === 0 && <p className="text-sm text-navy-500">No screenings yet.</p>}
          </ul>
        </div>
      </div>
    </DashboardShell>
  );
}
