"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { UploadDropzone } from "@/components/UploadDropzone";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchJobs } from "@/lib/slices/jobsSlice";
import { api } from "@/lib/api";
import { fetchApplicants, prependApplicants } from "@/lib/slices/applicantsSlice";
import { pushToast } from "@/lib/slices/uiSlice";
import type { Applicant } from "@/lib/types";

export default function IngestPage() {
  const dispatch = useAppDispatch();
  const jobs = useAppSelector((s) => s.jobs.items);
  const [jobId, setJobId] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchJobs());
  }, [dispatch]);

  useEffect(() => {
    if (!jobId && jobs[0]) setJobId(jobs[0]._id);
  }, [jobs, jobId]);

  const postForm = async (path: string, form: FormData) => {
    setBusy(true);
    try {
      const { data } = await api.post(path, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      dispatch(pushToast({ message: "Upload successful", kind: "success" }));
      if (data.applicants) dispatch(prependApplicants(data.applicants as Applicant[]));
      else if (data._id) dispatch(prependApplicants([data as Applicant]));
      dispatch(fetchApplicants({ jobId }));
    } catch {
      dispatch(pushToast({ message: "Upload failed", kind: "error" }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Applicant ingestion">
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card max-w-xl">
        <label className="text-xs font-semibold uppercase text-navy-500">Target job</label>
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
        >
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>
              {j.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-4">
          <h2 className="text-sm font-semibold text-navy-900">Manual applicant</h2>
          <ManualForm
            jobId={jobId}
            disabled={busy}
            onDone={() => dispatch(fetchApplicants({ jobId }))}
          />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-4">
          <h2 className="text-sm font-semibold text-navy-900">Structured profile (Umurava schema)</h2>
          <StructuredForm
            jobId={jobId}
            disabled={busy}
            onDone={() => dispatch(fetchApplicants({ jobId }))}
          />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">CSV upload</h2>
          <UploadDropzone
            accept=".csv"
            label="Upload CSV with columns: fullName, email, phone, location, skills, summary"
            onFile={(file) => {
              const fd = new FormData();
              fd.append("file", file);
              fd.append("jobId", jobId);
              void postForm("/api/applicants/upload/csv", fd);
            }}
          />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">Excel upload</h2>
          <UploadDropzone
            accept=".xlsx,.xls"
            label="First sheet with columns like CSV"
            onFile={(file) => {
              const fd = new FormData();
              fd.append("file", file);
              fd.append("jobId", jobId);
              void postForm("/api/applicants/upload/excel", fd);
            }}
          />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">Resume PDF</h2>
          <PdfForm jobId={jobId} disabled={busy} onUpload={postForm} />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">Resume link</h2>
          <LinkForm
            jobId={jobId}
            disabled={busy}
            onDone={() => dispatch(fetchApplicants({ jobId }))}
          />
        </section>
      </div>
    </DashboardShell>
  );
}

function ManualForm({
  jobId,
  disabled,
  onDone,
}: {
  jobId: string;
  disabled: boolean;
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  return (
    <form
      className="space-y-3 text-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target as HTMLFormElement);
        const body = Object.fromEntries(fd.entries());
        try {
          await api.post("/api/applicants/manual", { ...body, jobId });
          dispatch(pushToast({ message: "Applicant added", kind: "success" }));
          onDone();
        } catch {
          dispatch(pushToast({ message: "Failed", kind: "error" }));
        }
      }}
    >
      <input name="fullName" required placeholder="Full name" className="w-full rounded-xl border px-3 py-2" />
      <input name="email" type="email" required placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
      <input name="phone" placeholder="Phone" className="w-full rounded-xl border px-3 py-2" />
      <input name="location" placeholder="Location" className="w-full rounded-xl border px-3 py-2" />
      <textarea name="resumeText" rows={3} placeholder="Resume text" className="w-full rounded-xl border px-3 py-2" />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-xl bg-navy-900 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
      >
        Save
      </button>
    </form>
  );
}

function StructuredForm({
  jobId,
  disabled,
  onDone,
}: {
  jobId: string;
  disabled: boolean;
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  return (
    <form
      className="space-y-3 text-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target as HTMLFormElement);
        const firstName = String(fd.get("firstName") || "");
        const lastName = String(fd.get("lastName") || "");
        const fullName = `${firstName} ${lastName}`.trim();
        const email = String(fd.get("email") || "");
        const location = String(fd.get("location") || "");
        const yearsExperience = Number(fd.get("yearsExperience") || 0);
        const skills = String(fd.get("skills") || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const certs = String(fd.get("certs") || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const langs = String(fd.get("languages") || "English")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const talentProfileData = {
          firstName,
          lastName,
          email,
          headline: String(fd.get("headline") || ""),
          bio: String(fd.get("bio") || ""),
          location,
          skills: skills.map((name) => ({
            name,
            level: String(fd.get("skillLevel") || "Intermediate"),
            yearsOfExperience: yearsExperience,
          })),
          languages: langs.map((name) => ({
            name,
            proficiency: "Fluent",
          })),
          experience: [
            {
              company: String(fd.get("company") || "Unknown"),
              role: String(fd.get("currentRole") || "Engineer"),
              startDate: String(fd.get("expStart") || "2020-01"),
              endDate: String(fd.get("expEnd") || "Present"),
              description: String(fd.get("experienceDescription") || "Provided by recruiter"),
              technologies: skills,
              isCurrent: true,
            },
          ],
          education: [
            {
              institution: String(fd.get("institution") || "Unknown"),
              degree: String(fd.get("degree") || "Unknown"),
              fieldOfStudy: String(fd.get("fieldOfStudy") || "Unknown"),
              startYear: Number(fd.get("eduStartYear") || 2018),
              endYear: Number(fd.get("eduEndYear") || 2022),
            },
          ],
          certifications: certs.map((name) => ({
            name,
            issuer: "Unknown",
            issueDate: "2023-01",
          })),
          projects: [
            {
              name: String(fd.get("projectName") || "Portfolio Project"),
              description: String(fd.get("projectDescription") || "Project submitted by recruiter"),
              technologies: skills,
              role: String(fd.get("projectRole") || "Contributor"),
              startDate: String(fd.get("projectStart") || "2023-01"),
              endDate: String(fd.get("projectEnd") || "2024-01"),
            },
          ],
          availability: {
            status: String(fd.get("availabilityStatus") || "Open to Opportunities"),
            type: String(fd.get("availabilityType") || "Full-time"),
          },
          socialLinks: {
            linkedin: String(fd.get("linkedin") || ""),
            github: String(fd.get("github") || ""),
            portfolio: String(fd.get("portfolio") || ""),
          },
        };
        try {
          await api.post("/api/applicants/structured", {
            jobId,
            fullName,
            email,
            phone: String(fd.get("phone") || ""),
            location,
            talentProfileData,
            resumeText: String(fd.get("resumeText") || ""),
          });
          dispatch(pushToast({ message: "Structured profile saved", kind: "success" }));
          onDone();
        } catch {
          dispatch(pushToast({ message: "Failed", kind: "error" }));
        }
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <input name="firstName" required placeholder="First name" className="w-full rounded-xl border px-3 py-2" />
        <input name="lastName" required placeholder="Last name" className="w-full rounded-xl border px-3 py-2" />
      </div>
      <input name="email" required type="email" placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
      <input name="headline" placeholder="Headline" className="w-full rounded-xl border px-3 py-2" />
      <textarea name="bio" rows={2} placeholder="Bio" className="w-full rounded-xl border px-3 py-2" />
      <input name="yearsExperience" type="number" placeholder="Years experience" className="w-full rounded-xl border px-3 py-2" />
      <input name="location" placeholder="Location (City, Country)" className="w-full rounded-xl border px-3 py-2" />
      <input name="skillLevel" placeholder="Skill level (Beginner/Intermediate/Advanced/Expert)" className="w-full rounded-xl border px-3 py-2" />
      <input name="skills" placeholder="Skills (comma-separated)" className="w-full rounded-xl border px-3 py-2" />
      <input name="languages" placeholder="Languages (comma-separated)" className="w-full rounded-xl border px-3 py-2" />
      <input name="company" placeholder="Current company" className="w-full rounded-xl border px-3 py-2" />
      <input name="currentRole" placeholder="Current role" className="w-full rounded-xl border px-3 py-2" />
      <div className="grid grid-cols-2 gap-2">
        <input name="expStart" placeholder="Experience start YYYY-MM" className="w-full rounded-xl border px-3 py-2" />
        <input name="expEnd" placeholder="Experience end YYYY-MM or Present" className="w-full rounded-xl border px-3 py-2" />
      </div>
      <textarea name="experienceDescription" rows={2} placeholder="Experience description" className="w-full rounded-xl border px-3 py-2" />
      <input name="institution" placeholder="Institution" className="w-full rounded-xl border px-3 py-2" />
      <input name="degree" placeholder="Degree" className="w-full rounded-xl border px-3 py-2" />
      <input name="fieldOfStudy" placeholder="Field of study" className="w-full rounded-xl border px-3 py-2" />
      <div className="grid grid-cols-2 gap-2">
        <input name="eduStartYear" type="number" placeholder="Education start year" className="w-full rounded-xl border px-3 py-2" />
        <input name="eduEndYear" type="number" placeholder="Education end year" className="w-full rounded-xl border px-3 py-2" />
      </div>
      <input name="certs" placeholder="Certifications (comma-separated)" className="w-full rounded-xl border px-3 py-2" />
      <input name="projectName" placeholder="Project name" className="w-full rounded-xl border px-3 py-2" />
      <textarea name="projectDescription" rows={2} placeholder="Project description" className="w-full rounded-xl border px-3 py-2" />
      <input name="projectRole" placeholder="Project role" className="w-full rounded-xl border px-3 py-2" />
      <div className="grid grid-cols-2 gap-2">
        <input name="projectStart" placeholder="Project start YYYY-MM" className="w-full rounded-xl border px-3 py-2" />
        <input name="projectEnd" placeholder="Project end YYYY-MM" className="w-full rounded-xl border px-3 py-2" />
      </div>
      <select name="availabilityStatus" className="w-full rounded-xl border px-3 py-2">
        <option>Available</option>
        <option>Open to Opportunities</option>
        <option>Not Available</option>
      </select>
      <select name="availabilityType" className="w-full rounded-xl border px-3 py-2">
        <option>Full-time</option>
        <option>Part-time</option>
        <option>Contract</option>
      </select>
      <input name="linkedin" placeholder="LinkedIn URL (optional)" className="w-full rounded-xl border px-3 py-2" />
      <input name="github" placeholder="GitHub URL (optional)" className="w-full rounded-xl border px-3 py-2" />
      <input name="portfolio" placeholder="Portfolio URL (optional)" className="w-full rounded-xl border px-3 py-2" />
      <textarea name="resumeText" rows={2} placeholder="Optional resume text" className="w-full rounded-xl border px-3 py-2" />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-xl bg-navy-900 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
      >
        Save structured
      </button>
    </form>
  );
}

function PdfForm({
  jobId,
  disabled,
  onUpload,
}: {
  jobId: string;
  disabled: boolean;
  onUpload: (path: string, fd: FormData) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  return (
    <div className="space-y-3">
      <UploadDropzone accept="application/pdf" label="PDF resume" onFile={setFile} />
      <form
        className="space-y-2 text-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!file) return;
          const form = e.target as HTMLFormElement;
          const f = new FormData(form);
          const fd = new FormData();
          fd.append("file", file);
          fd.append("jobId", jobId);
          fd.append("fullName", String(f.get("fullName") || ""));
          fd.append("email", String(f.get("email") || ""));
          await onUpload("/api/applicants/upload/resume-pdf", fd);
        }}
      >
        <input name="fullName" required placeholder="Full name" className="w-full rounded-xl border px-3 py-2" />
        <input name="email" required type="email" placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
        <button
          type="submit"
          disabled={disabled || !file}
          className="rounded-xl bg-navy-900 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
        >
          Upload PDF
        </button>
      </form>
    </div>
  );
}

function LinkForm({
  jobId,
  disabled,
  onDone,
}: {
  jobId: string;
  disabled: boolean;
  onDone: () => void;
}) {
  const dispatch = useAppDispatch();
  return (
    <form
      className="space-y-3 text-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target as HTMLFormElement);
        try {
          await api.post("/api/applicants/upload/resume-link", {
            jobId,
            fullName: fd.get("fullName"),
            email: fd.get("email"),
            resumeLink: fd.get("resumeLink"),
          });
          dispatch(pushToast({ message: "Link saved", kind: "success" }));
          onDone();
        } catch {
          dispatch(pushToast({ message: "Failed", kind: "error" }));
        }
      }}
    >
      <input name="fullName" required placeholder="Full name" className="w-full rounded-xl border px-3 py-2" />
      <input name="email" required type="email" placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
      <input name="resumeLink" required placeholder="https://..." className="w-full rounded-xl border px-3 py-2" />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-xl bg-navy-900 text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
      >
        Save link
      </button>
    </form>
  );
}
