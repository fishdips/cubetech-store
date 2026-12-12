import Link from "next/link";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth";

// Temporary admin home. Replaced by the dashboard overview in Batch 4.2.
async function Welcome() {
  // Each admin page checks the session itself; the proxy and the layout are not relied on.
  await requireAdmin();
  return (
    <>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="text-muted mt-2">
        Summary cards arrive in a later batch. For now, manage{" "}
        <Link href="/admin/orders" className="text-grille font-bold underline underline-offset-2">
          orders
        </Link>{" "}
        and{" "}
        <Link href="/admin/products" className="text-grille font-bold underline underline-offset-2">
          products
        </Link>
        .
      </p>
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
