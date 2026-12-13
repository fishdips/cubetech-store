import { describe, expect, expectTypeOf, test } from "vitest";

import type { OrderStatus as DbOrderStatus } from "@/generated/prisma/enums";

import {
  ORDER_STATUSES,
  type OrderStatus,
  canCancel,
  canTransition,
  isFinal,
  nextStatuses,
  refusedTransitionText,
} from "./order-status";

const ALLOWED: [OrderStatus, OrderStatus][] = [
  ["PENDING", "CONFIRMED"],
  ["CONFIRMED", "PREPARING"],
  ["PREPARING", "SHIPPED"],
  ["SHIPPED", "COMPLETED"],
  ["PENDING", "CANCELLED"],
  ["CONFIRMED", "CANCELLED"],
];

test("domain statuses match the database enum exactly", () => {
  expectTypeOf<OrderStatus>().toEqualTypeOf<DbOrderStatus>();
});

describe("canTransition", () => {
  test.each(ALLOWED)("allows %s -> %s", (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  // Every other pair of statuses must be rejected: 36 pairs - 6 allowed = 30 rejected.
  const rejected = ORDER_STATUSES.flatMap((from) =>
    ORDER_STATUSES.map((to) => [from, to] as [OrderStatus, OrderStatus]),
  ).filter(([from, to]) => !ALLOWED.some(([a, b]) => a === from && b === to));

  test("rejects exactly 30 other combinations", () => {
    expect(rejected).toHaveLength(30);
  });

  test.each(rejected)("rejects %s -> %s", (from, to) => {
    expect(canTransition(from, to)).toBe(false);
  });
});

describe("cancellation", () => {
  test.each([
    ["PENDING", true],
    ["CONFIRMED", true],
    ["PREPARING", false],
    ["SHIPPED", false],
    ["COMPLETED", false],
    ["CANCELLED", false], // repeated cancellation is rejected
  ] as const)("canCancel(%s) is %s", (status, expected) => {
    expect(canCancel(status)).toBe(expected);
  });
});

test("only COMPLETED and CANCELLED are final", () => {
  expect(ORDER_STATUSES.filter(isFinal)).toEqual(["COMPLETED", "CANCELLED"]);
  expect(nextStatuses("COMPLETED")).toEqual([]);
});

test("a refused move is explained", () => {
  expect(refusedTransitionText("SHIPPED", "PENDING")).toBe(
    "An order cannot move from Shipped to Pending.",
  );
  expect(refusedTransitionText("COMPLETED", "SHIPPED")).toBe(
    "This order is already Completed. Its status can no longer change.",
  );
});
