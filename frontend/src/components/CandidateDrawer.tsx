"use client";

import { X } from "lucide-react";
import type { CandidateScore, Applicant } from "@/lib/types";
import { ScoreBar } from "./ScoreBar";
import { CategoryRadar } from "./RadarChart";

function resolveApplicant(c: CandidateScore): Applicant | null {
  if (c.applicantId && typeof c.applicantId === "object" && "_id" in c.applicantId) {
    return c.applicantId as Applicant;
  }
  return null;
}

export function CandidateDrawer({
  open,
  onClose,
  candidate,
}: {
  open: boolean;
  onClose: () => void;
  candidate: CandidateScore | null;
}) {
  if (!open || !candidate) return null;

  const app = resolveApplicant(candidate);

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <button type="button" className="absolute inset-0 bg-navy-950/40" onClick={onClose} />
      <div className="relative h-full w-full max-w-lg bg-white shadow-2xl border-l border-navy-100 overflow-y-auto animate-fade-in">
        <div className="sticky top-0 flex items-center justify-between border-b border-navy-100 bg-white/95 backdrop-blur px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-600">
              Rank #{candidate.rank}
            </p>
            <h2 className="text-lg font-bold text-navy-900">
              {app?.fullName || "Candidate"}
            </h2>
            <p className="text-sm text-navy-600">{app?.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-navy-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-navy-800">Match score</span>
              <span className="text-lg font-bold text-navy-900">{candidate.matchScore}</span>
            </div>
            <ScoreBar value={candidate.matchScore} />
          </div>
          <CategoryRadar data={candidate.categoryScores} />
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Recommendation</h3>
            <p className="mt-1 inline-flex rounded-full bg-navy-900 text-white text-xs font-semibold px-3 py-1">
              {candidate.recommendation}
            </p>
            <p className="mt-2 text-xs text-navy-500">
              Confidence: {(candidate.confidence * 100).toFixed(0)}%
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Strengths</h3>
            <ul className="mt-2 list-disc pl-5 text-sm text-navy-700 space-y-1">
              {candidate.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Gaps</h3>
            <ul className="mt-2 list-disc pl-5 text-sm text-navy-700 space-y-1">
              {candidate.gaps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Risk flags</h3>
            {candidate.riskFlags?.length ? (
              <ul className="mt-2 list-disc pl-5 text-sm text-amber-800 space-y-1">
                {candidate.riskFlags.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-navy-500">None flagged</p>
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Reasoning</h3>
            <p className="mt-2 text-sm text-navy-700 leading-relaxed">{candidate.reasoning}</p>
          </div>
          {app?.parsedResumeData?.summary && (
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Resume summary</h3>
              <p className="mt-2 text-sm text-navy-700">{app.parsedResumeData.summary}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
