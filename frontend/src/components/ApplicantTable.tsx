"use client";

import Link from "next/link";
import type { Applicant } from "@/lib/types";

export function ApplicantTable({
  rows,
  selectable,
  selected,
  onToggle,
  nameAsLink,
}: {
  rows: Applicant[];
  selectable?: boolean;
  selected: Set<string>;
  onToggle: (id: string) => void;
  nameAsLink?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-card">
      <table className="min-w-full text-sm">
        <thead className="bg-navy-50 text-left text-xs font-semibold uppercase text-navy-600">
          <tr>
            {selectable && <th className="px-4 py-3 w-10" />}
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Location</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a._id} className="border-t border-navy-100 hover:bg-navy-50/60">
              {selectable && (
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(a._id)}
                    onChange={() => onToggle(a._id)}
                    className="accent-emerald-600"
                  />
                </td>
              )}
              <td className="px-4 py-3 font-medium text-navy-900">
                {nameAsLink ? (
                  <Link href={`/dashboard/applicants/${a._id}`} className="hover:text-emerald-700 hover:underline">
                    {a.fullName}
                  </Link>
                ) : (
                  a.fullName
                )}
              </td>
              <td className="px-4 py-3 text-navy-700">{a.email}</td>
              <td className="px-4 py-3 text-navy-600">{a.sourceType}</td>
              <td className="px-4 py-3 text-navy-600">{a.location || "—"}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-navy-500">
                No applicants yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
