"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJob } from "@/lib/slices/jobsSlice";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useState } from "react";
import { deleteJob } from "@/lib/slices/jobsSlice";
import { useRouter } from "next/navigation";
import { pushToast } from "@/lib/slices/uiSlice";

export default function JobDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const dispatch = useAppDispatch();
  const job = useAppSelector((s) => s.jobs.current);
  const router = useRouter();
  const [delOpen, setDelOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchJob(id));
  }, [dispatch, id]);

  if (!job || job._id !== id) {
    return (
      <DashboardShell title="Job">
        <p className="text-sm text-navy-600">Loading…</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title={job.title}>
      <div className="flex flex-wrap gap-2 justify-end">
        <Link
          href={`/dashboard/jobs/${id}/edit`}
          className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-50"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => setDelOpen(true)}
          className="rounded-xl border border-red-200 text-red-700 px-4 py-2 text-sm font-semibold hover:bg-red-50"
        >
          Delete
        </button>
      </div>
      <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-navy-500 uppercase">Description</h2>
          <p className="mt-2 text-navy-800 whitespace-pre-wrap">{job.description}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-navy-500 uppercase">Requirements</h2>
          <p className="mt-2 text-navy-800 whitespace-pre-wrap">{job.requirements}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job.skillsRequired.map((s) => (
            <span
              key={s}
              className="text-xs font-medium rounded-full bg-emerald-50 text-emerald-900 px-2 py-1 border border-emerald-100"
            >
              {s}
            </span>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-4 text-sm text-navy-700">
          <div>
            <p className="text-xs uppercase text-navy-500 font-semibold">Experience</p>
            <p className="mt-1">{job.experienceYears}+ years</p>
          </div>
          <div>
            <p className="text-xs uppercase text-navy-500 font-semibold">Education</p>
            <p className="mt-1">{job.educationLevel}</p>
          </div>
          <div>
            <p className="text-xs uppercase text-navy-500 font-semibold">Location</p>
            <p className="mt-1">{job.location || "Flexible"}</p>
          </div>
        </div>
        <div className="pt-4 flex gap-3">
          <Link
            href={`/dashboard/applicants?jobId=${id}`}
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            View applicants
          </Link>
          <Link
            href={`/dashboard/screening?jobId=${id}`}
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            Run screening
          </Link>
        </div>
      </div>
      <ConfirmModal
        open={delOpen}
        onClose={() => setDelOpen(false)}
        title="Delete job?"
        description="This cannot be undone. Related applicants are not automatically deleted."
        danger
        confirmLabel="Delete"
        onConfirm={async () => {
          const res = await dispatch(deleteJob(id));
          if (deleteJob.fulfilled.match(res)) {
            dispatch(pushToast({ message: "Job deleted", kind: "success" }));
            router.push("/dashboard/jobs");
          }
        }}
      />
    </DashboardShell>
  );
}
