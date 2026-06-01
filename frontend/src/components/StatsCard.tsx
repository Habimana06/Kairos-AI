import { LucideIcon } from "lucide-react";

export function StatsCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-navy-900">{value}</p>
          {hint && <p className="mt-1 text-sm text-navy-600">{hint}</p>}
        </div>
        <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
