"use client";

export function FilterPanel({
  minScore,
  setMinScore,
  sort,
  setSort,
}: {
  minScore: number;
  setMinScore: (n: number) => void;
  sort: "rank" | "score_desc" | "score_asc";
  setSort: (s: "rank" | "score_desc" | "score_asc") => void;
}) {
  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card flex flex-wrap gap-4 items-end">
      <div>
        <label className="text-xs font-semibold uppercase text-navy-500">Min match score</label>
        <input
          type="range"
          min={0}
          max={100}
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
          className="block w-48 mt-1 accent-emerald-600"
        />
        <p className="text-xs text-navy-600 mt-1">{minScore}+</p>
      </div>
      <div>
        <label className="text-xs font-semibold uppercase text-navy-500">Sort</label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="mt-1 block rounded-xl border border-navy-200 px-3 py-2 text-sm"
        >
          <option value="rank">Rank (AI order)</option>
          <option value="score_desc">Score high → low</option>
          <option value="score_asc">Score low → high</option>
        </select>
      </div>
    </div>
  );
}
