"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchScreening, overrideCandidate } from "@/lib/slices/screeningSlice";
import { CandidateRankingTable } from "@/components/CandidateRankingTable";
import { CandidateDrawer } from "@/components/CandidateDrawer";
import { FilterPanel } from "@/components/FilterPanel";
import type { CandidateScore } from "@/lib/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "@/lib/api";
import { pushToast } from "@/lib/slices/uiSlice";

export default function ResultDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const dispatch = useAppDispatch();
  const screening = useAppSelector((s) => s.screening.current);
  const [drawer, setDrawer] = useState<CandidateScore | null>(null);
  const [minScore, setMinScore] = useState(0);
  const [sort, setSort] = useState<"rank" | "score_desc" | "score_asc">("rank");

  useEffect(() => {
    dispatch(fetchScreening(id));
  }, [dispatch, id]);

  const filtered = useMemo(() => {
    const candidates = screening?.candidates || [];
    let c = candidates.filter((x) => x.matchScore >= minScore);
    if (sort === "score_desc") c = [...c].sort((a, b) => b.matchScore - a.matchScore);
    if (sort === "score_asc") c = [...c].sort((a, b) => a.matchScore - b.matchScore);
    return c;
  }, [screening, minScore, sort]);

  const chartData = filtered.map((c) => ({
    name:
      typeof c.applicantId === "object" && c.applicantId && "fullName" in c.applicantId
        ? (c.applicantId as { fullName: string }).fullName.slice(0, 12)
        : `R${c.rank}`,
    score: c.matchScore,
  }));

  if (!screening || screening._id !== id) {
    return (
      <DashboardShell title="Results">
        <p className="text-sm text-navy-600">Loading…</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Screening results">
      {screening.usedFallback && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-sm px-4 py-3">
          Gemini fallback was used (missing key, timeout, or parse error). Scores are heuristic —
          review manually.
        </div>
      )}
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
        <p className="text-xs font-semibold uppercase text-navy-500">Job summary</p>
        <p className="mt-2 text-navy-800 text-sm leading-relaxed">{screening.jobSummary}</p>
      </div>
      <FilterPanel minScore={minScore} setMinScore={setMinScore} sort={sort} setSort={setSort} />
      <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card h-72">
        <p className="text-sm font-semibold text-navy-900 mb-2">Score visualization</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8eef6" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="score" fill="#10b981" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href={`${api.defaults.baseURL}/api/screenings/${id}/export/csv`}
          onClick={async (e) => {
            e.preventDefault();
            try {
              const { data } = await api.get<string>(`/api/screenings/${id}/export/csv`, {
                responseType: "text",
              });
              const blob = new Blob([data], { type: "text/csv" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `screening-${id}.csv`;
              a.click();
              URL.revokeObjectURL(url);
              dispatch(pushToast({ message: "CSV downloaded", kind: "success" }));
            } catch {
              dispatch(pushToast({ message: "Export failed", kind: "error" }));
            }
          }}
          className="rounded-xl bg-navy-900 text-white text-sm font-semibold px-4 py-2 hover:bg-navy-800"
        >
          Export CSV
        </a>
      </div>
      <CandidateRankingTable
        candidates={filtered}
        onRowClick={(c) => setDrawer(c)}
        onOverride={async (applicantId, status) => {
          await dispatch(overrideCandidate({ screeningId: id, applicantId, status }));
          dispatch(pushToast({ message: "Override saved", kind: "success" }));
        }}
      />
      <CandidateDrawer open={!!drawer} candidate={drawer} onClose={() => setDrawer(null)} />
    </DashboardShell>
  );
}
