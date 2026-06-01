"use client";

import { MarketingHeader } from "@/components/MarketingHeader";
import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <MarketingHeader />
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-3xl font-bold text-navy-900">Contact</h1>
        <p className="mt-2 text-navy-600 text-sm">
          Demo form — wire to your CRM later. For hackathon judges: this page is static UX only.
        </p>
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <div>
            <label className="text-sm font-medium text-navy-800">Name</label>
            <input
              required
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-navy-800">Work email</label>
            <input
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-navy-800">Message</label>
            <textarea
              required
              rows={4}
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-navy-800"
          >
            Send
          </button>
          {sent && <p className="text-sm text-emerald-700">Thanks — we&apos;ll get back to you.</p>}
        </form>
      </div>
    </div>
  );
}
