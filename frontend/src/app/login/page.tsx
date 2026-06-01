"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { login } from "@/lib/slices/authSlice";
import { useEffect } from "react";
import { pushToast } from "@/lib/slices/uiSlice";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

type Form = z.infer<typeof schema>;

export default function LoginPage() {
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
    const res = await dispatch(login(values));
    if (login.fulfilled.match(res)) {
      dispatch(pushToast({ message: "Welcome back", kind: "success" }));
      router.push("/dashboard");
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] px-4">
      <div className="w-full max-w-md rounded-2xl border border-navy-100 bg-white shadow-card p-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="h-10 w-10 rounded-xl bg-navy-900 text-white flex items-center justify-center font-bold">
            U
          </div>
          <div>
            <p className="text-xs uppercase font-semibold text-navy-500">Umurava</p>
            <h1 className="text-xl font-bold text-navy-900">Sign in</h1>
          </div>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-navy-800">Email</label>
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
          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-xl bg-navy-900 text-white py-2.5 text-sm font-semibold hover:bg-navy-800 disabled:opacity-60"
          >
            {status === "loading" ? "Signing in…" : "Continue"}
          </button>
        </form>
        <p className="mt-6 text-sm text-navy-600 text-center">
          New here?{" "}
          <Link href="/register" className="text-emerald-700 font-semibold hover:underline">
            Create an account
          </Link>
        </p>
        <p className="mt-4 text-xs text-navy-500 text-center">
          Demo seed: <span className="font-mono">demo@umurava.local</span> /{" "}
          <span className="font-mono">DemoPass123!</span>
        </p>
      </div>
    </div>
  );
}
