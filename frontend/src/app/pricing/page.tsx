import Link from "next/link";
import { MarketingHeader } from "@/components/MarketingHeader";
import { Check } from "lucide-react";

const tiers = [
  {
    name: "Starter",
    price: "$49",
    cadence: "/seat/mo",
    blurb: "For lean teams running occasional campaigns.",
    features: ["500 applicants / mo", "Top 10 shortlists", "CSV + PDF ingest", "Email support"],
  },
  {
    name: "Growth",
    price: "$129",
    cadence: "/seat/mo",
    blurb: "For high-volume hiring and structured Umurava profiles.",
    features: [
      "5,000 applicants / mo",
      "Top 10 / 20 shortlists",
      "Excel + resume links",
      "Audit logs + exports",
      "Priority support",
    ],
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Let’s talk",
    cadence: "",
    blurb: "Security review, SSO, custom weights, and SLA.",
    features: ["Dedicated success", "VPC / private deployment options", "Custom integrations"],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <MarketingHeader />
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold text-navy-900">Simple pricing (demo)</h1>
        <p className="mt-3 text-navy-600 max-w-2xl">
          Fake-but-realistic tiers for hackathon storytelling. Swap with your real packaging when
          you go live.
        </p>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`rounded-2xl border bg-white p-6 shadow-card flex flex-col ${
                t.highlight ? "border-emerald-400 ring-2 ring-emerald-100" : "border-navy-100"
              }`}
            >
              <p className="text-sm font-semibold text-emerald-700">{t.name}</p>
              <p className="mt-4 text-3xl font-bold text-navy-900">
                {t.price}
                <span className="text-base font-medium text-navy-500">{t.cadence}</span>
              </p>
              <p className="mt-2 text-sm text-navy-600">{t.blurb}</p>
              <ul className="mt-6 space-y-2 text-sm text-navy-700 flex-1">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`mt-6 inline-flex justify-center rounded-xl px-4 py-2.5 text-sm font-semibold ${
                  t.highlight
                    ? "bg-navy-900 text-white hover:bg-navy-800"
                    : "border border-navy-200 text-navy-900 hover:bg-navy-50"
                }`}
              >
                Choose {t.name}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
