import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { safeAdminPath } from "@/lib/domain/admin-auth";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin sign in" };

/** Reads ?next= (where to go after signing in); only admin paths survive safeAdminPath. */
async function LoginWithNext({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const { next } = await searchParams;
  return <LoginForm next={safeAdminPath(next)} />;
}

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-16">
      <div className="bg-paper w-full max-w-sm rounded-md px-6 py-8 shadow-sm md:px-8">
        <p className="text-paint text-xs font-extrabold tracking-[0.14em] uppercase">Kapé Kanto</p>
        <h1 className="mt-1 text-2xl font-extrabold">Store admin</h1>
        <p className="text-muted mt-1 text-sm">Sign in to manage orders and products.</p>
        <Suspense fallback={<div aria-hidden="true" className="mt-6 h-64" />}>
          <LoginWithNext searchParams={searchParams} />
        </Suspense>
      </div>
      <Link
        href="/"
        className="text-muted hover:text-ink inline-flex min-h-11 items-center text-sm font-bold underline-offset-4 hover:underline"
      >
        Back to the store
      </Link>
    </main>
  );
}
