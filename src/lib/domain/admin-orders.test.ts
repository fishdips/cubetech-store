import { describe, expect, it } from "vitest";

import {
  parseStatusChange,
  planStatusChange,
  STATUS_ACTION_LABELS,
  STATUS_STEPS,
} from "@/lib/domain/admin-orders";
import { nextStatuses, ORDER_STATUSES } from "@/lib/domain/order-status";

describe("parseStatusChange", () => {
  const valid = { orderNumber: "KK-20261210-3QRR", from: "PENDING", to: "CONFIRMED" };

  it("accepts a well-formed change", () => {
    expect(parseStatusChange(valid)).toEqual(valid);
  });

  it.each([
    { ...valid, orderNumber: "KK-1" },
    { ...valid, orderNumber: "1; drop table orders" },
    { ...valid, from: "pending" },
    { ...valid, to: "REFUNDED" },
    { ...valid, to: undefined },
    {},
  ])("rejects %j", (raw) => {
    expect(parseStatusChange(raw)).toBeNull();
  });
});

describe("planStatusChange", () => {
  it("allows each next step without touching stock", () => {
    for (const from of ORDER_STATUSES) {
      for (const to of nextStatuses(from).filter((s) => s !== "CANCELLED")) {
        expect(planStatusChange(from, to, null)).toEqual({ ok: true, restoreStock: false });
      }
    }
  });

  it("restores stock when cancelling from Pending or Confirmed", () => {
    expect(planStatusChange("PENDING", "CANCELLED", null)).toEqual({
      ok: true,
      restoreStock: true,
    });
    expect(planStatusChange("CONFIRMED", "CANCELLED", null)).toEqual({
      ok: true,
      restoreStock: true,
    });
  });

  it("never restores stock twice", () => {
    const restored = new Date("2026-12-10T00:00:00Z");
    expect(planStatusChange("CONFIRMED", "CANCELLED", restored)).toEqual({
      ok: true,
      restoreStock: false,
    });
  });

  it.each([
    ["PREPARING", "CANCELLED"],
    ["SHIPPED", "CANCELLED"],
    ["CANCELLED", "CANCELLED"],
    ["CONFIRMED", "PENDING"],
    ["PENDING", "SHIPPED"],
    ["COMPLETED", "SHIPPED"],
  ] as const)("refuses %s -> %s with a readable reason", (from, to) => {
    const plan = planStatusChange(from, to, null);
    expect(plan.ok).toBe(false);
    if (!plan.ok) expect(plan.message.length).toBeGreaterThan(10);
  });

  it("says final orders can't change", () => {
    const plan = planStatusChange("COMPLETED", "CANCELLED", null);
    expect(plan).toEqual({
      ok: false,
      message: "This order is already Completed. Its status can no longer change.",
    });
  });
});

describe("labels", () => {
  it("has a button label for every status", () => {
    for (const status of ORDER_STATUSES) expect(STATUS_ACTION_LABELS[status]).toBeTruthy();
  });

  it("lists the normal path in order, without Cancelled", () => {
    expect(STATUS_STEPS).toEqual(["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "COMPLETED"]);
  });
});
