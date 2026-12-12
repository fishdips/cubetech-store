// Admin sign-in rules that don't need a server: what a valid login looks like, who counts as an
// admin, where the visitor may be sent afterwards, and what the proxy does for each admin URL.
import { z } from "zod";

import { normalizeEmail } from "@/lib/domain/validation";

export const LOGIN_PATH = "/admin/login";
export const ADMIN_HOME = "/admin";

export const LOGIN_LIMITS = { email: 254, password: 128 } as const;

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { error: "Enter your email." })
    .max(LOGIN_LIMITS.email, { error: "That email is too long." })
    .pipe(z.email({ error: "Enter a valid email." }))
    .transform(normalizeEmail),
  // Passwords are never trimmed or changed: spaces can be part of one.
  password: z
    .string()
    .min(1, { error: "Enter your password." })
    .max(LOGIN_LIMITS.password, { error: "That password is too long." }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type LoginParse =
  { ok: true; data: LoginInput } | { ok: false; errors: Partial<Record<keyof LoginInput, string>> };

export function parseLogin(raw: { email?: unknown; password?: unknown }): LoginParse {
  const result = loginSchema.safeParse({ email: raw.email ?? "", password: raw.password ?? "" });
  if (result.success) return { ok: true, data: result.data };
  const errors: Partial<Record<keyof LoginInput, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof LoginInput;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

/**
 * Being signed in is not enough: the publishable key is public, so anyone could create an
 * account in our Supabase project. An admin is a user whose app_metadata says so. Users cannot
 * edit app_metadata themselves (only the server or the database can), unlike user_metadata.
 */
export function isAdminMetadata(appMetadata: unknown): boolean {
  return (
    typeof appMetadata === "object" &&
    appMetadata !== null &&
    (appMetadata as Record<string, unknown>).role === "admin"
  );
}

const ADMIN_PATH = /^\/admin(?:\/[A-Za-z0-9_-]+)*$/;

/**
 * Where to go after signing in. The login page remembers the admin page the visitor wanted
 * (?next=/admin/orders), but a link could put anything there ("https://evil.example",
 * "//evil.example"). Only plain admin paths are allowed; anything else goes to the dashboard.
 * Accepting any URL here would be an "open redirect".
 */
export function safeAdminPath(next: unknown): string {
  if (typeof next !== "string" || next.length > 200) return ADMIN_HOME;
  if (!ADMIN_PATH.test(next) || next === LOGIN_PATH) return ADMIN_HOME;
  return next;
}

export type ProxyDecision = { action: "continue" } | { action: "redirect"; to: string };

/**
 * What the proxy does with an admin URL. This is the first, fast check that keeps signed-out
 * visitors off admin pages; every admin page and action checks again on the server.
 *
 * Server action requests pass through even when signed out: the browser can't read a redirect
 * from here as an action's answer and would show an error. The action's own requireAdmin()
 * refuses the change and sends the visitor to the login page properly.
 */
export function adminProxyDecision(
  pathname: string,
  isAdmin: boolean,
  isServerAction = false,
): ProxyDecision {
  if (isServerAction) return { action: "continue" };
  const onLogin = pathname === LOGIN_PATH;
  if (isAdmin) return onLogin ? { action: "redirect", to: ADMIN_HOME } : { action: "continue" };
  if (onLogin) return { action: "continue" };
  const next = safeAdminPath(pathname);
  return {
    action: "redirect",
    to: next === ADMIN_HOME ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(next)}`,
  };
}
