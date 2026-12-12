// Figures calculated from products and orders: the dashboard cards and the customer list.
// Nothing here is stored, so the numbers can't drift away from the orders behind them.
// Callers must have checked requireAdmin() first.
import "server-only";

import { connection } from "next/server";

import { db } from "@/lib/db";

/** The definitions follow assessment section 11. */
export async function getDashboardFigures() {
  await connection();
  const [totalProducts, [orders]] = await Promise.all([
    db.product.count(), // inactive products included
    // One query for every order figure, so they all describe the same moment.
    db.$queryRaw<
      { total: number; pending: number; completed: number; customers: number; sales: bigint }[]
    >`
      SELECT count(*)::int AS total,
             count(*) FILTER (WHERE status = 'PENDING')::int AS pending,
             count(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
             count(DISTINCT customer_email)::int AS customers,
             coalesce(sum(total_cents) FILTER (WHERE status = 'COMPLETED'), 0)::bigint AS sales
      FROM orders`,
  ]);
  return {
    totalProducts,
    totalOrders: orders.total, // cancelled orders included
    pendingOrders: orders.pending,
    completedOrders: orders.completed,
    totalCustomers: orders.customers,
    totalSalesCents: Number(orders.sales), // Completed orders only
  };
}

/** A safety cap for the list. */
export const MAX_LISTED_CUSTOMERS = 500;

export type CustomerSummary = {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  completedCents: number;
};

/**
 * One row per email (stored trimmed and lower-cased at checkout), most recent customer first.
 * Name and phone come from the customer's latest order.
 */
export async function listCustomers(): Promise<CustomerSummary[]> {
  await connection();
  const rows = await db.$queryRaw<
    (Omit<CustomerSummary, "completedCents"> & { completed: bigint })[]
  >`
    SELECT customer_email AS email,
           (array_agg(customer_name ORDER BY created_at DESC, id DESC))[1] AS name,
           (array_agg(customer_phone ORDER BY created_at DESC, id DESC))[1] AS phone,
           count(*)::int AS "orderCount",
           coalesce(sum(total_cents) FILTER (WHERE status = 'COMPLETED'), 0)::bigint AS completed
    FROM orders
    GROUP BY customer_email
    ORDER BY max(created_at) DESC, customer_email
    LIMIT ${MAX_LISTED_CUSTOMERS}`;
  return rows.map(({ completed, ...customer }) => ({
    ...customer,
    completedCents: Number(completed),
  }));
}
