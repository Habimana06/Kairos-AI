import Link from "next/link";
import { MarketingHeader } from "@/components/MarketingHeader";
import { ArrowRight, Sparkles, Shield, LineChart } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <MarketingHeader />
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-fade-in">
          <p className="inline-flex items-center gap-2 rounded-full bg-white border border-navy-100 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Umurava AI Hackathon — production-style MVP
          </p>
          <h1 className="mt-6 text-4xl sm:text-5xl font-bold text-navy-900 leading-tight">
            Screen high-volume applicants with explainable AI rankings.
          </h1>
          <p className="mt-5 text-lg text-navy-600 max-w-xl">
            Upload structured Umurava profiles or external CSV/Excel/PDFs. Gemini parses resumes,
            scores against your job, and returns a transparent Top 10/20 shortlist — you stay in
            control.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 text-white px-6 py-3 text-sm font-semibold shadow-card hover:bg-navy-800"
            >
              Start screening
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-xl border border-navy-200 bg-white px-6 py-3 text-sm font-semibold text-navy-800 hover:bg-navy-50"
            >
              View pricing
            </Link>
          </div>
          <div className="mt-10 grid sm:grid-cols-3 gap-4 text-sm text-navy-600">
            <div className="rounded-2xl bg-white border border-navy-100 p-4 shadow-card">
              <LineChart className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 font-semibold text-navy-900">Ranked shortlists</p>
              <p>Weighted scoring you can tune per organization.</p>
            </div>
            <div className="rounded-2xl bg-white border border-navy-100 p-4 shadow-card">
              <Shield className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 font-semibold text-navy-900">Recruiter guardrails</p>
              <p>Strengths, gaps, risks, and override workflows.</p>
            </div>
            <div className="rounded-2xl bg-white border border-navy-100 p-4 shadow-card">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 font-semibold text-navy-900">Gemini-powered</p>
              <p>Official @google/generative-ai SDK on the backend.</p>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-6 bg-gradient-to-tr from-emerald-200/40 to-navy-200/40 blur-3xl rounded-[2rem]" />
          <div className="relative rounded-[2rem] border border-navy-100 bg-white shadow-card p-6 space-y-4 animate-fade-in">
            <p className="text-xs font-semibold uppercase text-navy-500">Live preview</p>
            <div className="rounded-xl bg-navy-900 text-white p-4">
              <p className="text-sm font-semibold">Senior Full-Stack Engineer</p>
              <p className="text-xs text-navy-200 mt-1">Top match · 92 · STRONG_HIRE</p>
            </div>
            <div className="space-y-2">
              <div className="h-2 rounded-full bg-navy-100 overflow-hidden">
                <div className="h-full w-[92%] bg-emerald-500 rounded-full" />
              </div>
              <p className="text-sm text-navy-700">
                “Strong TypeScript/React alignment; verify distributed systems depth in interview.”
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-navy-100 p-3">
                <p className="font-semibold text-navy-900">Strengths</p>
                <p className="text-navy-600 mt-1">Modern stack, shipping velocity</p>
              </div>
              <div className="rounded-xl border border-navy-100 p-3">
                <p className="font-semibold text-navy-900">Gaps</p>
                <p className="text-navy-600 mt-1">Limited public scale metrics</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
