import type { Metadata } from "next";

// Admin pages must never show up in search results.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Admin layout. Sidebar navigation and the login guard are added in Sprint 3/4.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-full flex-1 flex-col">{children}</div>;
}
