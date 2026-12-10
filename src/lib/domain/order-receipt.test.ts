import { describe, expect, it } from "vitest";

import { ORDER_STATUSES } from "@/lib/domain/order-status";
import { firstName, nextSteps, statusNote } from "@/lib/domain/order-receipt";
import { PAYMENT_METHODS } from "@/lib/domain/validation";

describe("nextSteps", () => {
  it.each(PAYMENT_METHODS)("gives three steps for %s", (method) => {
    const steps = nextSteps(method, 52000);
    expect(steps).toHaveLength(3);
    for (const step of steps) {
      expect(step.title).not.toBe("");
      expect(step.body).not.toBe("");
    }
  });

  it.each(PAYMENT_METHODS)("names the exact total for %s", (method) => {
    const text = nextSteps(method, 237000)
      .map((step) => step.title)
      .join(" ");
    expect(text).toContain("PHP 2,370.00");
  });

  it("asks cash on delivery customers to pay on arrival, last", () => {
    expect(nextSteps("CASH_ON_DELIVERY", 52000).at(-1)?.title).toMatch(/on arrival/);
  });

  it("asks prepaid customers to pay before we send", () => {
    for (const method of ["E_WALLET", "BANK_TRANSFER"] as const) {
      const titles = nextSteps(method, 52000).map((step) => step.title);
      expect(titles[1]).toMatch(/^Send/);
      expect(titles[2]).toMatch(/send it$/);
    }
  });

  it("tells each prepaid method where its payment details come from", () => {
    expect(nextSteps("E_WALLET", 100)[0]?.body).toContain("e-wallet");
    expect(nextSteps("BANK_TRANSFER", 100)[0]?.body).toContain("bank account");
  });
});

describe("statusNote", () => {
  it.each(ORDER_STATUSES)("has a sentence for %s", (status) => {
    expect(statusNote(status)).toMatch(/[.!]$/);
  });

  it("is different for every status", () => {
    const notes = new Set(ORDER_STATUSES.map(statusNote));
    expect(notes.size).toBe(ORDER_STATUSES.length);
  });
});

describe("firstName", () => {
  it.each([
    ["Ana Maria Santos", "Ana"],
    ["  Jose   Rizal ", "Jose"],
    ["Mang Tomas", "Mang"],
    ["Ligaya", "Ligaya"],
  ])("%j -> %j", (full, first) => {
    expect(firstName(full)).toBe(first);
  });
});
