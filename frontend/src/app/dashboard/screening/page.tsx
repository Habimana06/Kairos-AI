import { Suspense } from "react";
import { ScreeningClient } from "./ScreeningClient";

export default function ScreeningPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-navy-600">Loading…</div>}>
      <ScreeningClient />
    </Suspense>
  );
}
