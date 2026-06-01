import { MarketingHeader } from "@/components/MarketingHeader";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <MarketingHeader />
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-4xl font-bold text-navy-900">About this build</h1>
        <p className="text-navy-700 mt-4">
          Umurava Talent Screen is an AI-assisted hiring workflow for recruiters facing noisy
          applicant funnels. It pairs a Next.js recruiter console with an Express + MongoDB API,
          using Google Gemini for structured resume parsing and batch screening with explicit JSON
          outputs.
        </p>
        <p className="text-navy-700 mt-4">
          The product philosophy is simple: models recommend, recruiters decide. Every shortlisted
          candidate ships with strengths, gaps, risk flags, and plain-language reasoning so teams
          can defend decisions internally and move faster without sacrificing diligence.
        </p>
      </div>
    </div>
  );
}
