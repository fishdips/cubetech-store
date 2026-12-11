// Admin reads and writes for orders. Callers must have checked requireAdmin() first: this file
// trusts that the request comes from an admin and only enforces the order rules.
import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { db } from "@/lib/db";
import { type StatusChange, planStatusChange } from "@/lib/domain/admin-orders";
import { isOrderNumber } from "@/lib/domain/order-number";
import { STATUS_LABELS } from "@/lib/domain/order-status";

/** A safety cap for the list; pagination is an optional extra in the assessment. */
export const MAX_LISTED_ORDERS = 500;

/** All orders, newest first, with what the list shows. */
export async function listOrders() {
  await connection();
  return db.order.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_LISTED_ORDERS,
    select: {
      orderNumber: true,
      customerName: true,
      createdAt: true,
      totalCents: true,
      paymentMethod: true,
      status: true,
      _count: { select: { items: true } },
    },
  });
}

/** One order with everything the details page shows, or null for an unknown number. */
export const getAdminOrder = cache(async (orderNumber: string) => {
  await connection();
  if (!isOrderNumber(orderNumber)) return null;
  return db.order.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      customerPhone: true,
      deliveryAddress: true,
      paymentMethod: true,
      notes: true,
      status: true,
      totalCents: true,
      stockRestoredAt: true,
      createdAt: true,
      updatedAt: true,
      items: {
        orderBy: { id: "asc" },
        select: {
          productId: true,
          productName: true,
          unitPriceCents: true,
          quantity: true,
          lineTotalCents: true,
        },
      },
    },
  });
});

export type StatusChangeResult =
  | { ok: true; restoredStock: boolean }
  | { ok: false; reason: "not-found" | "invalid" | "stale"; message: string };

class ChangeRefused extends Error {
  constructor(readonly result: Extract<StatusChangeResult, { ok: false }>) {
    super(result.message);
  }
}

/**
 * Moves an order to a new status in one transaction. The update only matches if the order is
 * still in the status the admin saw (and, for a cancel, if its stock was never restored). Two
 * clicks or two tabs therefore can't both succeed: the database locks the row, the second update
 * finds the status already changed, matches nothing, and is refused. Stock comes back only from
 * the update that won, so it is restored exactly once.
 */
export async function changeOrderStatus(change: StatusChange): Promise<StatusChangeResult> {
  try {
    return await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { orderNumber: change.orderNumber },
        select: {
          id: true,
          status: true,
          stockRestoredAt: true,
          items: { select: { productId: true, quantity: true } },
        },
      });
      if (!order) {
        throw new ChangeRefused({
          ok: false,
          reason: "not-found",
          message: "This order no longer exists.",
        });
      }
      if (order.status !== change.from) {
        throw new ChangeRefused({
          ok: false,
          reason: "stale",
          message: `This order was updated elsewhere and is now ${STATUS_LABELS[order.status]}. Check it and try again.`,
        });
      }

      const plan = planStatusChange(order.status, change.to, order.stockRestoredAt);
      if (!plan.ok)
        throw new ChangeRefused({ ok: false, reason: "invalid", message: plan.message });

      const { count } = await tx.order.updateMany({
        where: {
          id: order.id,
          status: change.from,
          ...(plan.restoreStock ? { stockRestoredAt: null } : {}),
        },
        data: {
          status: change.to,
          ...(plan.restoreStock ? { stockRestoredAt: new Date() } : {}),
        },
      });
      if (count !== 1) {
        throw new ChangeRefused({
          ok: false,
          reason: "stale",
          message: "This order was updated at the same moment elsewhere. Check it and try again.",
        });
      }

      if (plan.restoreStock) {
        // Same lock order as placeOrder (by product id) so the two can't deadlock.
        const items = [...order.items].sort((a, b) => a.productId - b.productId);
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
      return { ok: true as const, restoredStock: plan.restoreStock };
    });
  } catch (error) {
    if (error instanceof ChangeRefused) return error.result;
    throw error;
  }
}
