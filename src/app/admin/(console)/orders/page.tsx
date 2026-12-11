import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StatusBadge } from "@/components/admin/status-badge";
import { listOrders, MAX_LISTED_ORDERS } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/domain/dates";
import { formatPrice } from "@/lib/domain/money";
import { PAYMENT_METHOD_LABELS } from "@/lib/domain/validation";

export const metadata: Metadata = { title: "Orders" };

type Orders = Awaited<ReturnType<typeof listOrders>>;

const detailsHref = (orderNumber: string) => `/admin/orders/${orderNumber}`;

function EmptyOrders() {
  return (
    <div className="bg-paper mt-6 rounded-md px-6 py-12 text-center">
      <h2 className="text-lg font-extrabold">No orders yet</h2>
      <p className="text-muted mx-auto mt-2 max-w-[44ch]">
        Orders placed in the store appear here, newest first. Refresh this page to see new ones.
      </p>
      <Link
        href="/products"
        className="bg-grille text-sign hover:bg-wall-deep mt-6 inline-flex min-h-12 items-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
      >
        Open the store
      </Link>
    </div>
  );
}

/** Desktop: one row per order. */
function OrdersTable({ orders }: { orders: Orders }) {
  return (
    <div className="bg-paper mt-6 overflow-hidden rounded-md max-md:hidden">
      <table className="w-full text-left text-sm">
        <thead className="border-grille/10 text-muted border-b text-xs tracking-wide uppercase">
          <tr>
            <th scope="col" className="px-4 py-3 font-bold">
              Order
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Customer
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Placed
            </th>
            <th scope="col" className="px-4 py-3 text-right font-bold">
              Total
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Payment
            </th>
            <th scope="col" className="px-4 py-3 font-bold">
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-grille/8 divide-y">
          {orders.map((order) => (
            <tr key={order.orderNumber} className="hover:bg-concrete/60">
              <td className="tabular px-4 py-3 font-bold whitespace-nowrap">{order.orderNumber}</td>
              <td className="max-w-[16rem] truncate px-4 py-3">{order.customerName}</td>
              <td className="text-muted px-4 py-3 whitespace-nowrap">
                {formatDateTime(order.createdAt)}
              </td>
              <td className="tabular px-4 py-3 text-right font-bold whitespace-nowrap">
                {formatPrice(order.totalCents)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-4 py-2 text-right">
                <Link
                  href={detailsHref(order.orderNumber)}
                  className="text-grille hover:bg-grille/8 inline-flex min-h-11 items-center rounded-md px-3 font-bold whitespace-nowrap underline underline-offset-2"
                >
                  View details
                  <span className="sr-only"> for order {order.orderNumber}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Phones: one card per order; the whole card is the link. */
function OrderCards({ orders }: { orders: Orders }) {
  return (
    <ul className="mt-6 space-y-3 md:hidden">
      {orders.map((order) => (
        <li key={order.orderNumber}>
          <Link
            href={detailsHref(order.orderNumber)}
            className="bg-paper block rounded-md px-4 py-3 active:translate-y-px"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="tabular font-bold">{order.orderNumber}</span>
              <StatusBadge status={order.status} />
            </span>
            <span className="mt-1 block truncate">{order.customerName}</span>
            <span className="text-muted mt-1 flex justify-between gap-3 text-sm">
              <span>
                {formatDateTime(order.createdAt)} · {PAYMENT_METHOD_LABELS[order.paymentMethod]}
              </span>
              <span className="tabular text-ink shrink-0 font-bold">
                {formatPrice(order.totalCents)}
              </span>
            </span>
            <span className="text-grille mt-2 block text-sm font-bold underline underline-offset-2">
              View details
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function OrdersList() {
  await requireAdmin();
  const orders = await listOrders();
  return (
    <>
      <p className="text-muted mt-1 text-sm">
        {orders.length === 0
          ? "Nothing to show yet."
          : `${orders.length} ${orders.length === 1 ? "order" : "orders"}, newest first.`}
        {orders.length === MAX_LISTED_ORDERS && ` Showing the latest ${MAX_LISTED_ORDERS}.`}
      </p>
      {orders.length === 0 ? (
        <EmptyOrders />
      ) : (
        <>
          <OrdersTable orders={orders} />
          <OrderCards orders={orders} />
        </>
      )}
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <h1 className="text-2xl font-extrabold">Orders</h1>
      <Suspense fallback={<div aria-hidden="true" className="bg-paper/60 mt-7 h-64 rounded-md" />}>
        <OrdersList />
      </Suspense>
    </main>
  );
}
