// Rules for changing an order's status from the admin, kept free of the database so they can be
// tested. The transitions themselves live in order-status.ts; this file adds what the admin
// screen needs on top: reading the submitted form, the button wording, and whether stock goes
// back on the shelf.
import { z } from "zod";

import { isOrderNumber } from "@/lib/domain/order-number";
import {
  canTransition,
  ORDER_STATUSES,
  type OrderStatus,
  InvalidTransitionError,
} from "@/lib/domain/order-status";

const statusChangeSchema = z.object({
  orderNumber: z.string().refine(isOrderNumber),
  /** the status the admin saw on screen; if the order moved on since, the change is refused */
  from: z.enum(ORDER_STATUSES),
  to: z.enum(ORDER_STATUSES),
});

export type StatusChange = z.infer<typeof statusChangeSchema>;

export function parseStatusChange(raw: Record<string, unknown>): StatusChange | null {
  const result = statusChangeSchema.safeParse(raw);
  return result.success ? result.data : null;
}

export type StatusPlan = { ok: true; restoreStock: boolean } | { ok: false; message: string };

/**
 * Whether a change is allowed and if it returns stock. Stock goes back only when an order is
 * cancelled and its stock has not been restored before: stockRestoredAt is the "exactly once"
 * guard, and the database update checks it again so two clicks can't both restore.
 */
export function planStatusChange(
  from: OrderStatus,
  to: OrderStatus,
  stockRestoredAt: Date | null,
): StatusPlan {
  if (!canTransition(from, to)) {
    return { ok: false, message: new InvalidTransitionError(from, to).message };
  }
  return { ok: true, restoreStock: to === "CANCELLED" && stockRestoredAt === null };
}

/** The button that moves an order to this status. */
export const STATUS_ACTION_LABELS: Record<OrderStatus, string> = {
  PENDING: "Mark as pending",
  CONFIRMED: "Confirm order",
  PREPARING: "Start preparing",
  SHIPPED: "Mark as shipped",
  COMPLETED: "Mark as completed",
  CANCELLED: "Cancel order",
};

/** The normal path, in order (Cancelled is a side exit, not a step). */
export const STATUS_STEPS: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "COMPLETED",
];
