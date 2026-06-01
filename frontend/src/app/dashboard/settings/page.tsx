"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setUser } from "@/lib/slices/authSlice";
import { updateSettings } from "@/lib/slices/settingsSlice";
import { pushToast } from "@/lib/slices/uiSlice";

const schema = z.object({
  organization: z.string().optional(),
  skills: z.coerce.number().min(0).max(100),
  experience: z.coerce.number().min(0).max(100),
  education: z.coerce.number().min(0).max(100),
  extras: z.coerce.number().min(0).max(100),
  soft_skills: z.coerce.number().min(0).max(100),
  defaultShortlistSize: z.union([z.literal(10), z.literal(20)]),
  notifyEmail: z.boolean(),
});

type Form = z.infer<typeof schema>;

export default function SettingsPage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      organization: "",
      skills: 40,
      experience: 30,
      education: 15,
      extras: 10,
      soft_skills: 5,
      defaultShortlistSize: 10,
      notifyEmail: false,
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        organization: user.organization,
        skills: user.scoringWeights.skills,
        experience: user.scoringWeights.experience,
        education: user.scoringWeights.education,
        extras: user.scoringWeights.extras,
        soft_skills: user.scoringWeights.soft_skills,
        defaultShortlistSize: user.preferences.defaultShortlistSize,
        notifyEmail: user.preferences.notifyEmail,
      });
    }
  }, [user, reset]);

  if (!user) {
    return (
      <DashboardShell title="Settings">
        <p className="text-sm text-navy-600">Loading…</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Settings">
      <div className="max-w-xl rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-navy-900">Organization</h2>
        <form
          className="mt-4 space-y-6"
          onSubmit={handleSubmit(async (values) => {
            const sum =
              values.skills +
              values.experience +
              values.education +
              values.extras +
              values.soft_skills;
            if (sum !== 100) {
              dispatch(
                pushToast({
                  message: `Weights must sum to 100% (currently ${sum}%)`,
                  kind: "error",
                })
              );
              return;
            }
            const res = await dispatch(
              updateSettings({
                organization: values.organization,
                scoringWeights: {
                  skills: values.skills,
                  experience: values.experience,
                  education: values.education,
                  extras: values.extras,
                  soft_skills: values.soft_skills,
                },
                preferences: {
                  defaultShortlistSize: values.defaultShortlistSize,
                  notifyEmail: values.notifyEmail,
                },
              })
            );
            if (updateSettings.fulfilled.match(res)) {
              dispatch(setUser(res.payload));
              dispatch(pushToast({ message: "Settings saved", kind: "success" }));
            }
          })}
        >
          <div>
            <label className="text-sm font-medium text-navy-800">Organization name</label>
            <input
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              {...register("organization")}
            />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Scoring weights (%)</h3>
            <p className="text-xs text-navy-500 mt-1">Must total 100. Used on next Gemini screening run.</p>
            <div className="mt-3 grid sm:grid-cols-2 gap-3">
              {(
                [
                  ["skills", "Skills"],
                  ["experience", "Experience"],
                  ["education", "Education"],
                  ["extras", "Extras"],
                  ["soft_skills", "Soft skills"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-navy-600">{label}</label>
                  <input
                    type="number"
                    className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
                    {...register(key)}
                  />
                  {(errors as Record<string, { message?: string }>)[key]?.message && (
                    <p className="text-xs text-red-600 mt-1">
                      {(errors as Record<string, { message?: string }>)[key]?.message}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Recruiter preferences</h3>
            <div className="mt-3 flex flex-wrap gap-4 items-center">
              <label className="text-sm text-navy-800 flex items-center gap-2">
                <span>Default shortlist</span>
                <select
                  className="rounded-xl border border-navy-200 px-2 py-1 text-sm"
                  {...register("defaultShortlistSize", { valueAsNumber: true })}
                >
                  <option value={10}>Top 10</option>
                  <option value={20}>Top 20</option>
                </select>
              </label>
              <label className="text-sm text-navy-800 flex items-center gap-2">
                <input type="checkbox" {...register("notifyEmail")} className="accent-emerald-600" />
                Email notifications (UI only)
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-navy-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-navy-800"
          >
            Save settings
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
