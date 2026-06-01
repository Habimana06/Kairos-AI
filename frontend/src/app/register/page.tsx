"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { register as registerUser } from "@/lib/slices/authSlice";
import { useEffect } from "react";
import { pushToast } from "@/lib/slices/uiSlice";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8, "At least 8 characters"),
  organization: z.string().optional(),
});

type Form = z.infer<typeof schema>;

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { status, error, user } = useAppSelector((s) => s.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  useEffect(() => {
    if (status === "failed" && error) dispatch(pushToast({ message: error, kind: "error" }));
  }, [status, error, dispatch]);

  const onSubmit = handleSubmit(async (values) => {
    const res = await dispatch(
      registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        organization: values.organization,
      })
    );
    if (registerUser.fulfilled.match(res)) {
      dispatch(pushToast({ message: "Account created", kind: "success" }));
      router.push("/dashboard");
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] px-4">
      <div className="w-full max-w-md rounded-2xl border border-navy-100 bg-white shadow-card p-8">
        <h1 className="text-xl font-bold text-navy-900">Create recruiter account</h1>
        <p className="text-sm text-navy-600 mt-1">Join Umurava Talent Screen</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-navy-800">Full name</label>
            <input
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              {...register("name")}
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-navy-800">Work email</label>
            <input
              type="email"
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-navy-800">Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-navy-800">Organization (optional)</label>
            <input
              className="mt-1 w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
              {...register("organization")}
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-xl bg-navy-900 text-white py-2.5 text-sm font-semibold hover:bg-navy-800 disabled:opacity-60"
          >
            {status === "loading" ? "Creating…" : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-sm text-navy-600 text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-700 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
