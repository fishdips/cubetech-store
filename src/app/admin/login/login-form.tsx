"use client";

import { useActionState } from "react";

import { signIn, type SignInState } from "@/app/admin/actions";
import { LOGIN_LIMITS } from "@/lib/domain/admin-auth";

const FIELD =
  "bg-paper text-ink border-grille/35 hover:border-grille/60 mt-1.5 min-h-11 w-full rounded-md border-2 px-3 transition-colors duration-150 aria-invalid:border-paint";

const MESSAGES: Partial<Record<SignInState["status"], string>> = {
  failed: "That email and password don't match an admin account.",
  unavailable: "We couldn't reach the sign-in service. Please try again in a moment.",
};

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signIn, { status: "idle" });
  const email = state.status === "idle" ? "" : state.email;
  const errors = state.status === "invalid" ? state.errors : {};
  const message =
    state.status === "limited"
      ? `Too many sign-in attempts. Please try again in ${state.wait}.`
      : MESSAGES[state.status];

  return (
    <form action={formAction} noValidate className="mt-6 space-y-4">
      {message && (
        <p
          role="alert"
          className="border-paint bg-paint/5 rounded-sm border-l-4 px-4 py-3 text-sm font-bold"
        >
          {message}
        </p>
      )}

      <div>
        <label htmlFor="login-email" className="text-grille block text-sm font-bold">
          Email
        </label>
        {/* key: after each attempt React resets the form; this keeps the typed email in it */}
        <input
          key={`email-${email}`}
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={LOGIN_LIMITS.email}
          defaultValue={email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          className={FIELD}
        />
        {errors.email && (
          <p id="login-email-error" className="text-paint mt-1.5 text-sm font-bold">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="text-grille block text-sm font-bold">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={LOGIN_LIMITS.password}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? "login-password-error" : undefined}
          className={FIELD}
        />
        {errors.password && (
          <p id="login-password-error" className="text-paint mt-1.5 text-sm font-bold">
            {errors.password}
          </p>
        )}
      </div>

      <input type="hidden" name="next" value={next} />
      {/* Honeypot: hidden from people; simple bots fill every field and get refused. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="bg-grille text-sign hover:bg-wall-deep inline-flex min-h-12 w-full items-center justify-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
