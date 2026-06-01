"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job } from "@/lib/types";

const schema = z.object({
  title: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  requirements: z.string().min(1, "Required"),
  skillsRequired: z.string().min(1, "Comma-separated skills"),
  educationLevel: z.string().optional().default(""),
  experienceYears: z.coerce.number().min(0).default(0),
  location: z.string().optional().default(""),
  jobType: z.string().optional().default("full-time"),
});

export type JobFormValues = z.infer<typeof schema>;

export type JobSubmitPayload = Omit<JobFormValues, "skillsRequired"> & { skillsRequired: string[] };

export function JobForm({
  initial,
  onSubmit,
  submitLabel = "Save job",
}: {
  initial?: Partial<Job>;
  onSubmit: (values: JobSubmitPayload) => void | Promise<void>;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      requirements: initial?.requirements ?? "",
      skillsRequired: (initial?.skillsRequired || []).join(", "),
      educationLevel: initial?.educationLevel ?? "",
      experienceYears: initial?.experienceYears ?? 0,
      location: initial?.location ?? "",
      jobType: initial?.jobType ?? "full-time",
    },
  });

  const submit = handleSubmit(async (values) => {
    const skills = values.skillsRequired
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean);
    await onSubmit({ ...values, skillsRequired: skills });
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="text-sm font-medium text-navy-800">Title</label>
        <input
          className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          {...register("title")}
        />
        {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium text-navy-800">Description</label>
        <textarea
          rows={4}
          className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>
        )}
      </div>
      <div>
        <label className="text-sm font-medium text-navy-800">Requirements</label>
        <textarea
          rows={4}
          className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          {...register("requirements")}
        />
        {errors.requirements && (
          <p className="text-xs text-red-600 mt-1">{errors.requirements.message}</p>
        )}
      </div>
      <div>
        <label className="text-sm font-medium text-navy-800">Skills (comma-separated)</label>
        <input
          className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          {...register("skillsRequired")}
        />
        {errors.skillsRequired && (
          <p className="text-xs text-red-600 mt-1">{errors.skillsRequired.message}</p>
        )}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-navy-800">Education level</label>
          <input
            className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            {...register("educationLevel")}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-navy-800">Min years experience</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            {...register("experienceYears")}
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-navy-800">Location</label>
          <input
            className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            {...register("location")}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-navy-800">Job type</label>
          <input
            className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            {...register("jobType")}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-navy-800 disabled:opacity-60"
      >
        {isSubmitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
