"use client";

import type { CandidateScore, Applicant } from "@/lib/types";
import { ScoreBar } from "./ScoreBar";

function nameOf(c: CandidateScore): string {
  const a = c.applicantId;
  if (a && typeof a === "object" && "fullName" in a) return (a as Applicant).fullName;
  return "Candidate";
}

export function CandidateRankingTable({
  candidates,
  onRowClick,
  onOverride,
}: {
  candidates: CandidateScore[];
  onRowClick: (c: CandidateScore) => void;
  onOverride?: (applicantId: string, status: "approved" | "rejected" | "pending") => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
      <table className="min-w-full text-sm">
        <thead className="bg-navy-50 text-left text-xs font-semibold uppercase text-navy-600">
          <tr>
            <th className="px-4 py-3">Rank</th>
            <th className="px-4 py-3">Candidate</th>
            <th className="px-4 py-3 w-48">Score</th>
            <th className="px-4 py-3">Rec</th>
            <th className="px-4 py-3">Override</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => {
            const id =
              typeof c.applicantId === "string"
                ? c.applicantId
                : (c.applicantId as Applicant)._id;
            return (
              <tr
                key={id + c.rank}
                className="border-t border-navy-100 cursor-pointer hover:bg-navy-50/70"
                onClick={() => onRowClick(c)}
              >
                <td className="px-4 py-3 font-semibold text-navy-900">#{c.rank}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-navy-900">{nameOf(c)}</p>
                  <p className="text-xs text-navy-500">
                    {(c.riskFlags?.length || 0) > 0 ? "Has risk flags" : "Clean flags"}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-navy-900 w-8">{c.matchScore}</span>
                    <ScoreBar value={c.matchScore} />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold px-2 py-1 border border-emerald-100">
                    {c.recommendation}
                  </span>
                </td>
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      className={`text-xs rounded-lg px-2 py-1 border ${
                        c.recruiterOverride === "approved"
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "border-navy-200"
                      }`}
                      onClick={() => onOverride?.(id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className={`text-xs rounded-lg px-2 py-1 border ${
                        c.recruiterOverride === "rejected"
                          ? "bg-red-600 text-white border-red-600"
                          : "border-navy-200"
                      }`}
                      onClick={() => onOverride?.(id, "rejected")}
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      className="text-xs rounded-lg px-2 py-1 border border-navy-200"
                      onClick={() => onOverride?.(id, "pending")}
                    >
                      Reset
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
