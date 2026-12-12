import type { Metadata } from "next";
import { Suspense } from "react";

import { listCustomers, MAX_LISTED_CUSTOMERS } from "@/lib/admin-reports";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/domain/money";

export const metadata: Metadata = { title: "Customers" };

const orders = (count: number) => `${count} ${count === 1 ? "order" : "orders"}`;

async function Customers() {
  await requireAdmin();
  const customers = await listCustomers();

  if (customers.length === 0) {
    return (
      <div className="bg-paper mt-6 rounded-md px-6 py-12 text-center">
        <h2 className="text-lg font-extrabold">No customers yet</h2>
        <p className="text-muted mt-2">Anyone who places an order appears here.</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-muted mt-1 text-sm">
        {customers.length} {customers.length === 1 ? "customer" : "customers"}, most recent order
        first. One row per email; name and number are from the latest order.
        {customers.length === MAX_LISTED_CUSTOMERS && ` Showing the first ${MAX_LISTED_CUSTOMERS}.`}
      </p>

      <div className="bg-paper mt-6 overflow-hidden rounded-md max-md:hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-grille/10 text-muted border-b text-xs tracking-wide uppercase">
            <tr>
              <th scope="col" className="px-5 py-3 font-bold">
                Name
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                Email
              </th>
              <th scope="col" className="px-4 py-3 font-bold">
                Contact number
              </th>
              <th scope="col" className="px-4 py-3 text-right font-bold">
                Orders
              </th>
              <th scope="col" className="px-5 py-3 text-right font-bold">
                Completed total
              </th>
            </tr>
          </thead>
          <tbody className="divide-grille/8 divide-y">
            {customers.map((customer) => (
              <tr key={customer.email}>
                <td className="px-5 py-3 font-bold break-words">{customer.name}</td>
                <td className="px-4 py-3 break-all">{customer.email}</td>
                <td className="tabular px-4 py-3 whitespace-nowrap">{customer.phone}</td>
                <td className="tabular px-4 py-3 text-right">{customer.orderCount}</td>
                <td className="tabular px-5 py-3 text-right font-bold whitespace-nowrap">
                  {formatPrice(customer.completedCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-6 space-y-3 md:hidden">
        {customers.map((customer) => (
          <li key={customer.email} className="bg-paper rounded-md px-4 py-3">
            <h2 className="font-bold break-words">{customer.name}</h2>
            <p className="text-sm break-all">{customer.email}</p>
            <p className="tabular text-sm">{customer.phone}</p>
            <p className="mt-2 flex justify-between gap-3 text-sm">
              <span className="text-muted">{orders(customer.orderCount)}</span>
              <span>
                <span className="text-muted">Completed </span>
                <strong className="tabular">{formatPrice(customer.completedCents)}</strong>
              </span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminCustomersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <h1 className="text-2xl font-extrabold">Customers</h1>
      <Suspense fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-64 rounded-md" />}>
        <Customers />
      </Suspense>
    </main>
  );
}
