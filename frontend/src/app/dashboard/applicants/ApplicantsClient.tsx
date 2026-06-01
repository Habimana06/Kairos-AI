"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ApplicantTable } from "@/components/ApplicantTable";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchApplicants } from "@/lib/slices/applicantsSlice";
import { fetchJobs } from "@/lib/slices/jobsSlice";

export function ApplicantsClient() {
  const dispatch = useAppDispatch();
  const applicants = useAppSelector((s) => s.applicants.items);
  const jobs = useAppSelector((s) => s.jobs.items);
  const searchParams = useSearchParams();
  const initialJob = searchParams.get("jobId") || "";
  const [jobId, setJobId] = useState(initialJob);
  const [skill, setSkill] = useState("");

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchApplicants({ jobId: jobId || undefined, skill: skill || undefined }));
  }, [dispatch, jobId, skill]);

  return (
    <DashboardShell title="Applicants">
      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs font-semibold uppercase text-navy-500">Job</label>
          <select
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className="mt-1 block rounded-xl border border-navy-200 px-3 py-2 text-sm min-w-[200px]"
          >
            <option value="">All my jobs</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-navy-500">Skill keyword</label>
          <input
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="e.g. TypeScript"
            className="mt-1 block rounded-xl border border-navy-200 px-3 py-2 text-sm w-48"
          />
        </div>
        <Link
          href="/dashboard/ingest"
          className="ml-auto rounded-xl bg-navy-900 text-white text-sm font-semibold px-4 py-2 hover:bg-navy-800 h-10 inline-flex items-center"
        >
          Add / upload
        </Link>
      </div>
      <ApplicantTable
        rows={applicants}
        selectable={false}
        selected={new Set()}
        onToggle={() => {}}
        nameAsLink
      />
    </DashboardShell>
  );
}
