// Runs before every /admin request. Two jobs:
// 1. keep the Supabase session fresh: an expired access token is swapped for a new one here,
//    and the new cookies are written to the response
// 2. a first, fast gate: signed-out visitors are sent to the login page before any admin page
//    renders. It is not the only check: admin pages and actions call requireAdmin() too.
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { adminProxyDecision, isAdminMetadata } from "@/lib/domain/admin-auth";
import { supabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseConfig();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // no-store headers: a response carrying a session must never be cached and served to
        // someone else
        for (const [header, value] of Object.entries(headers)) response.headers.set(header, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isAdmin = isAdminMetadata(data?.claims.app_metadata);
  const isServerAction = request.method === "POST" && request.headers.has("next-action");
  const decision = adminProxyDecision(request.nextUrl.pathname, isAdmin, isServerAction);
  if (decision.action === "continue") return response;

  const redirect = NextResponse.redirect(new URL(decision.to, request.url));
  // keep any refreshed (or cleared) session cookies on the redirect too
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
