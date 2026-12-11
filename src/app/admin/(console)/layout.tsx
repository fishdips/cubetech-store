import { Suspense } from "react";

import { AdminBar, AdminBarFallback } from "@/components/admin/admin-bar";

// Every signed-in admin page sits under this bar. The login page is outside this group, so it
// gets the plain admin ground without the bar.
export default function AdminConsoleLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense fallback={<AdminBarFallback />}>
        <AdminBar />
      </Suspense>
      {children}
    </>
  );
}
