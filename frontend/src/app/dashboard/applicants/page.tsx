import { Suspense } from "react";
import { ApplicantsClient } from "./ApplicantsClient";

export default function ApplicantsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-navy-600">Loading applicants…</div>
      }
    >
      <ApplicantsClient />
    </Suspense>
  );
}
