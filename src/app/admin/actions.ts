"use server";

// Admin sign in and sign out. Sign-in checks the input, then two rate limits (this visitor, and
// this email from anywhere), then asks Supabase. Every failure gets the same message, so the
// form never reveals whether an email has an account or is an admin.
import { isAuthApiError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isAdminMetadata, LOGIN_PATH, parseLogin, safeAdminPath } from "@/lib/domain/admin-auth";
import { clientIp, waitText } from "@/lib/domain/rate-limit";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SignInState =
  | { status: "idle" }
  | { status: "invalid"; email: string; errors: { email?: string; password?: string } }
  /** wrong email or password, or not an admin: deliberately one answer for all three */
  | { status: "failed"; email: string }
  | { status: "limited"; email: string; wait: string }
  | { status: "unavailable"; email: string };

const text = (value: FormDataEntryValue | null) => (typeof value === "string" ? value : "");

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = text(formData.get("email")).slice(0, 254);
  const next = safeAdminPath(text(formData.get("next")));

  // Honeypot: people never see this field. Answer bots like a wrong password.
  if (text(formData.get("website")) !== "") return { status: "failed", email };

  const parsed = parseLogin({ email, password: text(formData.get("password")) });
  if (!parsed.ok) return { status: "invalid", email, errors: parsed.errors };

  try {
    const ip = clientIp(await headers());
    for (const check of [
      () => consumeRateLimit("login", ip),
      () => consumeRateLimit("loginAccount", `email:${parsed.data.email}`),
    ]) {
      const limit = await check();
      if (!limit.ok) return { status: "limited", email, wait: waitText(limit.retryAfterSeconds) };
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) {
      if (isAuthApiError(error) && error.status === 429) {
        return { status: "limited", email, wait: "a few minutes" };
      }
      if (isAuthApiError(error) && error.status < 500) return { status: "failed", email };
      throw error;
    }
    if (!isAdminMetadata(data.user.app_metadata)) {
      // A real account, but not an admin: end the session it just got and answer as usual.
      await supabase.auth.signOut();
      return { status: "failed", email };
    }
  } catch (error) {
    console.error("admin sign-in failed:", error instanceof Error ? error.message : error);
    return { status: "unavailable", email };
  }

  // Outside the try: redirect() works by throwing, and the catch above must not swallow it.
  redirect(next);
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}
