"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";
import { signInAdminAction, type ActionResult } from "@/app/admin/actions";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(signInAdminAction, null);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone bg-white p-8 shadow-sm sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sand text-champagne-dark">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-xs tracking-[0.14em] text-champagne-dark uppercase">
            Sunshine Kids Wear
          </p>
          <p className="mt-3 text-sm text-taupe">
            Private store management area. Authorized administrator access only.
          </p>
        </div>

        {!configured && (
          <div className="mt-6 rounded-2xl border border-[#E8D2A2] bg-[#FAF3E3] p-4 text-xs leading-relaxed text-[#6E5019]">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Supabase Setup Required</p>
                <p className="mt-1">
                  Before signing in, configure{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                  in <code className="font-mono">.env.local</code>, run{" "}
                  <code className="font-mono">supabase/schema.sql</code>, and
                  create your single admin account.
                </p>
              </div>
            </div>
          </div>
        )}

        {state && !state.success && state.error && (
          <div className="mt-6 rounded-2xl border border-[#E4C2BE] bg-[#F5E6E4] px-4 py-3 text-xs font-medium text-[#83342E]">
            {state.error}
          </div>
        )}

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-ink"
            >
              Admin Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@example.com"
              className="mt-1.5 w-full rounded-xl border border-stone bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-champagne focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-ink"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-stone bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-champagne focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || !configured}
            className="mt-2 w-full rounded-full bg-[#2B2623] px-6 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-stone pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
