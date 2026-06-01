"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ApplicantTable } from "@/components/ApplicantTable";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJobs } from "@/lib/slices/jobsSlice";
import { fetchApplicants } from "@/lib/slices/applicantsSlice";
import { runScreening } from "@/lib/slices/screeningSlice";
import { pushToast } from "@/lib/slices/uiSlice";

export function ScreeningClient() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const jobs = useAppSelector((s) => s.jobs.items);
  const applicants = useAppSelector((s) => s.applicants.items);
  const runStatus = useAppSelector((s) => s.screening.runStatus);
  const [jobId, setJobId] = useState(searchParams.get("jobId") || "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [shortlist, setShortlist] = useState<10 | 20>(10);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  useEffect(() => {
    if (!jobId && jobs[0]) setJobId(jobs[0]._id);
  }, [jobs, jobId]);

  useEffect(() => {
    if (jobId) dispatch(fetchApplicants({ jobId }));
  }, [dispatch, jobId]);

  const jobApplicants = useMemo(
    () => applicants.filter((a) => a.jobId === jobId),
    [applicants, jobId]
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const selectAll = () => {
    if (selected.size === jobApplicants.length) setSelected(new Set());
    else setSelected(new Set(jobApplicants.map((a) => a._id)));
  };

  useEffect(() => {
    if (runStatus !== "loading") {
      setProgress(0);
      return;
    }
    const t = setInterval(() => {
      setProgress((p) => (p >= 90 ? 90 : p + 5));
    }, 400);
    return () => clearInterval(t);
  }, [runStatus]);

  return (
    <DashboardShell title="Run screening">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 rounded-2xl border border-navy-100 bg-white p-5 shadow-card space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase text-navy-500">Job</label>
            <select
              value={jobId}
              onChange={(e) => {
                setJobId(e.target.value);
                setSelected(new Set());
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
          <div>
            <label className="text-xs font-semibold uppercase text-navy-500">Shortlist size</label>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setShortlist(10)}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  shortlist === 10 ? "bg-navy-900 text-white border-navy-900" : "border-navy-200"
                }`}
              >
                Top 10
              </button>
              <button
                type="button"
                onClick={() => setShortlist(20)}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  shortlist === 20 ? "bg-navy-900 text-white border-navy-900" : "border-navy-200"
                }`}
              >
                Top 20
              </button>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-navy-500">Progress</p>
            <div className="mt-2 h-2 rounded-full bg-navy-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${runStatus === "loading" ? progress : 0}%` }}
              />
            </div>
            <p className="text-xs text-navy-500 mt-1">
              {runStatus === "loading"
                ? "Calling Gemini batch screening…"
                : "Idle — select applicants and run"}
            </p>
          </div>
          <button
            type="button"
            disabled={runStatus === "loading" || selected.size === 0}
            onClick={async () => {
              const res = await dispatch(
                runScreening({
                  jobId,
                  applicantIds: Array.from(selected),
                  shortlistCount: shortlist,
                })
              );
              if (runScreening.fulfilled.match(res)) {
                setProgress(100);
                dispatch(pushToast({ message: "Screening complete", kind: "success" }));
                router.push(`/dashboard/results/${res.payload._id}`);
              } else {
                dispatch(pushToast({ message: "Screening failed", kind: "error" }));
              }
            }}
            className="w-full rounded-xl bg-emerald-600 text-white py-2.5 text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            {runStatus === "loading" ? "Running…" : "Run AI screening"}
          </button>
          <button
            type="button"
            onClick={selectAll}
            className="w-full text-sm font-semibold text-navy-700 hover:text-emerald-700"
          >
            Toggle select all ({jobApplicants.length})
          </button>
        </div>
        <div className="lg:col-span-2">
          <ApplicantTable
            rows={jobApplicants}
            selectable
            selected={selected}
            onToggle={toggle}
          />
        </div>
      </div>
    </DashboardShell>
  );
}
