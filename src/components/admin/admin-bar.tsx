import Link from "next/link";

import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";

/** The admin's top bar: store name, sections, who is signed in, and Sign out. */
export async function AdminBar() {
  const admin = await requireAdmin();
  return (
    <header className="bg-paper border-grille/10 border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 md:px-6">
        <Link href="/admin" className="font-extrabold">
          Kapé Kanto <span className="text-muted font-bold">Admin</span>
        </Link>
        <div className="max-sm:order-last max-sm:w-full sm:mr-auto sm:ml-4">
          <AdminNav />
        </div>
        <div className="flex min-w-0 items-center gap-3 text-sm">
          <span className="text-muted truncate max-sm:hidden" title={admin.email}>
            {admin.email}
          </span>
          <form action={signOut}>
            <button
              type="submit"
              className="border-grille/30 hover:bg-grille/5 min-h-11 rounded-md border-2 px-4 font-bold transition-colors duration-150"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

export function AdminBarFallback() {
  return <div aria-hidden="true" className="bg-paper border-grille/10 h-[4.25rem] border-b" />;
}
