// The two public Supabase settings. Both are safe in the browser: the publishable key only lets
// a visitor do what the project's Auth settings and database policies allow. The app never
// uses a secret Supabase key.
export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / _PUBLISHABLE_KEY are not set. See .env.example.");
  }
  return { url, key };
}
