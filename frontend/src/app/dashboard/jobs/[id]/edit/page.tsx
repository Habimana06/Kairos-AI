"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { JobForm } from "@/components/JobForm";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJob, updateJob } from "@/lib/slices/jobsSlice";
import { pushToast } from "@/lib/slices/uiSlice";

export default function EditJobPage() {
  const params = useParams();
  const id = String(params.id);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const job = useAppSelector((s) => s.jobs.current);

  useEffect(() => {
    dispatch(fetchJob(id));
  }, [dispatch, id]);

  if (!job || job._id !== id) {
    return (
      <DashboardShell title="Edit job">
        <p className="text-sm text-navy-600">Loading…</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title={`Edit — ${job.title}`}>
      <div className="max-w-2xl rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <JobForm
          initial={job}
          submitLabel="Save changes"
          onSubmit={async (values) => {
            const res = await dispatch(
              updateJob({
                id,
                title: values.title,
                description: values.description,
                requirements: values.requirements,
                skillsRequired: values.skillsRequired,
                educationLevel: values.educationLevel,
                experienceYears: values.experienceYears,
                location: values.location,
                jobType: values.jobType,
              })
            );
            if (updateJob.fulfilled.match(res)) {
              dispatch(pushToast({ message: "Job updated", kind: "success" }));
              router.push(`/dashboard/jobs/${id}`);
            }
          }}
        />
      </div>
    </DashboardShell>
  );
}
