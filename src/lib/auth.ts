// Who is signed in to the admin. Every admin page and every admin action calls requireAdmin():
// the proxy already turned signed-out visitors away, but a server action can be called directly
// with a crafted request, so each one checks again instead of trusting that a page was shown.
import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { isAdminMetadata, LOGIN_PATH } from "@/lib/domain/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Admin = { id: string; email: string };

/**
 * The signed-in admin, or null. getClaims() verifies the session token's signature, unlike
 * getSession(), which would trust whatever is in the cookie. cache() shares one check per request.
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  // Per-request: never prerendered (getClaims also reads the clock to check token expiry).
  await connection();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data) return null;
  const { claims } = data;
  if (!isAdminMetadata(claims.app_metadata)) return null;
  return { id: claims.sub, email: claims.email ?? "" };
});

/** The signed-in admin; anyone else is sent to the login page. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect(LOGIN_PATH);
  return admin;
}
