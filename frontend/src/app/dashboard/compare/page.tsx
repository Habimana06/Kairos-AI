"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJobs } from "@/lib/slices/jobsSlice";
import { fetchApplicants } from "@/lib/slices/applicantsSlice";
import type { Applicant } from "@/lib/types";
import { CategoryRadar } from "@/components/RadarChart";

export default function ComparePage() {
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((s) => s.jobs.items);
  const applicants = useAppSelector((s) => s.applicants.items);
  const [jobId, setJobId] = useState("");
  const [a, setA] = useState("");
  const [b, setB] = useState("");

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  useEffect(() => {
    if (!jobId && jobs[0]) setJobId(jobs[0]._id);
  }, [jobs, jobId]);

  useEffect(() => {
    if (jobId) dispatch(fetchApplicants({ jobId }));
  }, [dispatch, jobId]);

  const pool = useMemo(
    () => applicants.filter((x) => x.jobId === jobId),
    [applicants, jobId]
  );

  const left = pool.find((x) => x._id === a) || null;
  const right = pool.find((x) => x._id === b) || null;

  return (
    <DashboardShell title="Compare candidates">
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card max-w-3xl space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase text-navy-500">Job</label>
          <select
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setA("");
              setB("");
            }}
            className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
          >
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold uppercase text-navy-500">Candidate A</label>
            <select
              value={a}
              onChange={(e) => setA(e.target.value)}
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            >
              <option value="">Select…</option>
              {pool.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-navy-500">Candidate B</label>
            <select
              value={b}
              onChange={(e) => setB(e.target.value)}
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            >
              <option value="">Select…</option>
              {pool.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {left && right && (
        <div className="grid lg:grid-cols-2 gap-6">
          <CandidatePanel person={left} />
          <CandidatePanel person={right} />
        </div>
      )}
    </DashboardShell>
  );
}

function CandidatePanel({ person }: { person: Applicant }) {
  const radar = {
    skills: person.parsedResumeData.skills.length * 6,
    experience: person.parsedResumeData.experience.length * 10,
    education: person.parsedResumeData.education.length * 8,
    extras:
      person.parsedResumeData.certifications.length * 4 +
      person.parsedResumeData.projects.length * 5,
    soft_skills: 12,
  };
  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-4">
      <div>
        <h2 className="text-lg font-bold text-navy-900">{person.fullName}</h2>
        <p className="text-sm text-navy-600">{person.email}</p>
        <p className="text-xs text-navy-500 mt-1">{person.sourceType}</p>
      </div>
      <CategoryRadar data={radar} />
      <div>
        <p className="text-xs font-semibold uppercase text-navy-500">Skills</p>
        <p className="text-sm text-navy-800 mt-1">{person.parsedResumeData.skills.join(", ") || "—"}</p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase text-navy-500">Summary</p>
        <p className="text-sm text-navy-800 mt-1">{person.parsedResumeData.summary || "unknown"}</p>
      </div>
    </div>
  );
}
