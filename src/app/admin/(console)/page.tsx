import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth";

// Temporary admin home. Replaced by the dashboard overview in Batch 4.2.
async function Welcome() {
  // Each admin page checks the session itself; the proxy and the layout are not relied on.
  await requireAdmin();
  return (
    <>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="text-muted mt-2">You&apos;re signed in. Orders and products arrive next.</p>
    </>
  );
}

export default function AdminHomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 md:px-6">
      <Suspense fallback={<div aria-hidden="true" className="h-16" />}>
        <Welcome />
      </Suspense>
    </main>
  );
}
