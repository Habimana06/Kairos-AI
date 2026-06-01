"use client";

import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { JobForm } from "@/components/JobForm";
import { useAppDispatch } from "@/lib/hooks";
import { createJob } from "@/lib/slices/jobsSlice";
import { pushToast } from "@/lib/slices/uiSlice";

export default function NewJobPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  return (
    <DashboardShell title="Create job">
      <div className="max-w-2xl rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <JobForm
          submitLabel="Create job"
          onSubmit={async (values) => {
            const res = await dispatch(
              createJob({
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
            if (createJob.fulfilled.match(res)) {
              dispatch(pushToast({ message: "Job created", kind: "success" }));
              router.push(`/dashboard/jobs/${res.payload._id}`);
            }
          }}
        />
      </div>
    </DashboardShell>
  );
}
