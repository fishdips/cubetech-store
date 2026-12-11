import type { Metadata } from "next";

// Admin pages must never show up in search results.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// Admin ground shared by the login page and the signed-in console ((console)/layout.tsx).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Admin is a working tool, not the store front: plain light ground, ink text.
  return <div className="bg-concrete text-ink flex min-h-full flex-1 flex-col">{children}</div>;
}
