import Link from "next/link";
import { Suspense } from "react";

import { getDashboardFigures } from "@/lib/admin-reports";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/domain/money";

/** The six summary figures (assessment section 11). Each says what it counts and links there. */
async function SummaryCards() {
  // Each admin page checks the session itself; the proxy and the layout are not relied on.
  await requireAdmin();
  const figures = await getDashboardFigures();
  const cards = [
    {
      label: "Total Sales",
      value: formatPrice(figures.totalSalesCents),
      note: "Completed orders only",
      href: "/admin/orders",
    },
    {
      label: "Pending Orders",
      value: figures.pendingOrders,
      note: "Waiting to be confirmed",
      href: "/admin/orders",
    },
    {
      label: "Completed Orders",
      value: figures.completedOrders,
      note: "Delivered",
      href: "/admin/orders",
    },
    {
      label: "Total Orders",
      value: figures.totalOrders,
      note: "Including cancelled",
      href: "/admin/orders",
    },
    {
      label: "Total Customers",
      value: figures.totalCustomers,
      note: "Unique emails",
      href: "/admin/customers",
    },
    {
      label: "Total Products",
      value: figures.totalProducts,
      note: "Including inactive",
      href: "/admin/products",
    },
  ];

  return (
    <ul className="mt-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
      {cards.map((card) => (
        <li key={card.label} className="max-sm:first:col-span-2 max-sm:last:col-span-2">
          <Link
            href={card.href}
            className="bg-paper hover:bg-paper/70 block h-full rounded-md px-4 py-4 transition-colors duration-150 md:px-5 md:py-5"
          >
            <span className="block text-sm font-bold">{card.label}</span>
            <span className="tabular mt-1 block text-2xl font-extrabold md:text-3xl">
              {card.value}
            </span>
            <span className="text-muted mt-1 block text-sm">{card.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminHomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <Suspense fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-72 rounded-md" />}>
        <SummaryCards />
      </Suspense>
    </main>
  );
}
