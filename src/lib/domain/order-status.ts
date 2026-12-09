// Order status rules (assessment section 10).
//
//   PENDING -> CONFIRMED -> PREPARING -> SHIPPED -> COMPLETED
//      |           |
//      +-----------+--> CANCELLED      (only from Pending or Confirmed)
//
// COMPLETED and CANCELLED are final. Moving backwards or skipping a step is not allowed.
// The admin screen and the server both use these functions, so the rule lives in one place.

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  SHIPPED: "Shipped",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

/** The statuses an order may move to next (empty for final statuses). */
export function nextStatuses(from: OrderStatus): readonly OrderStatus[] {
  return NEXT[from];
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return NEXT[from].includes(to);
}

export function isFinal(status: OrderStatus): boolean {
  return NEXT[status].length === 0;
}

export function canCancel(status: OrderStatus): boolean {
  return canTransition(status, "CANCELLED");
}

export class InvalidTransitionError extends Error {
  constructor(
    readonly from: OrderStatus,
    readonly to: OrderStatus,
  ) {
    super(
      isFinal(from)
        ? `This order is already ${STATUS_LABELS[from]}. Its status can no longer change.`
        : `An order cannot move from ${STATUS_LABELS[from]} to ${STATUS_LABELS[to]}.`,
    );
    this.name = "InvalidTransitionError";
  }
}

/** Throws InvalidTransitionError unless the move is allowed. */
export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
}
