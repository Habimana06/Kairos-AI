"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchApplicant } from "@/lib/slices/applicantsSlice";
import { CategoryRadar } from "@/components/RadarChart";

export default function ApplicantProfilePage() {
  const params = useParams();
  const id = String(params.id);
  const dispatch = useAppDispatch();
  const a = useAppSelector((s) => s.applicants.current);

  useEffect(() => {
    dispatch(fetchApplicant(id));
  }, [dispatch, id]);

  if (!a || a._id !== id) {
    return (
      <DashboardShell title="Candidate">
        <p className="text-sm text-navy-600">Loading…</p>
      </DashboardShell>
    );
  }

  const radar = {
    skills: a.parsedResumeData.skills.length * 5,
    experience: a.parsedResumeData.experience.length * 8,
    education: a.parsedResumeData.education.length * 7,
    extras:
      a.parsedResumeData.certifications.length * 3 + a.parsedResumeData.projects.length * 4,
    soft_skills: 10,
  };

  return (
    <DashboardShell title={a.fullName}>
      <div className="flex gap-2 text-sm">
        <Link href="/dashboard/applicants" className="text-emerald-700 font-semibold">
          ← Applicants
        </Link>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-4">
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Contact</p>
            <p className="text-navy-900 font-medium">{a.email}</p>
            <p className="text-sm text-navy-600">{a.phone || "—"} · {a.location || "—"}</p>
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Source</p>
            <p className="text-sm text-navy-800">{a.sourceType}</p>
            {a.resumeLink && (
              <a href={a.resumeLink} className="text-sm text-emerald-700 underline break-all">
                {a.resumeLink}
              </a>
            )}
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Parsed summary</p>
            <p className="text-sm text-navy-800 mt-1 whitespace-pre-wrap">
              {a.parsedResumeData.summary || "unknown"}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Skills</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {a.parsedResumeData.skills.map((s) => (
                <span
                  key={s}
                  className="text-xs rounded-full bg-navy-50 border border-navy-100 px-2 py-1"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Structured profile</p>
            <pre className="mt-2 text-xs bg-navy-50 rounded-xl p-3 overflow-x-auto text-navy-800">
              {JSON.stringify(a.talentProfileData, null, 2)}
            </pre>
          </div>
        </div>
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
          <p className="text-sm font-semibold text-navy-900">Profile signal chart</p>
          <p className="text-xs text-navy-500 mt-1">
            Illustrative radar from parsed resume density — final AI scores appear after screening.
          </p>
          <div className="mt-4">
            <CategoryRadar data={radar} />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
