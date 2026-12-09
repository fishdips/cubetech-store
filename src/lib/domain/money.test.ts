import { describe, expect, test } from "vitest";

import {
  MAX_PRICE_CENTS,
  cartTotal,
  centsToInput,
  formatPrice,
  lineTotal,
  parsePrice,
} from "./money";

describe("cartTotal", () => {
  test("assessment example: 2 x PHP 120.00 + 1 x PHP 85.50 = PHP 325.50", () => {
    const total = cartTotal([
      { unitPriceCents: 12000, quantity: 2 },
      { unitPriceCents: 8550, quantity: 1 },
    ]);
    expect(total).toBe(32550);
    expect(formatPrice(total)).toBe("PHP 325.50");
  });

  test("is exact where floating point is not (0.10 + 0.20)", () => {
    expect(0.1 + 0.2).not.toBe(0.3); // the problem we are avoiding
    expect(
      cartTotal([
        { unitPriceCents: 10, quantity: 1 },
        { unitPriceCents: 20, quantity: 1 },
      ]),
    ).toBe(30);
  });

  test("empty cart totals zero", () => {
    expect(cartTotal([])).toBe(0);
  });
});

describe("lineTotal", () => {
  test("multiplies price by quantity", () => {
    expect(lineTotal(8550, 3)).toBe(25650);
  });

  test.each([
    [12.5, 1],
    [-100, 1],
    [100, 1.5],
    [100, -1],
  ])("rejects invalid input (price %s, quantity %s)", (price, quantity) => {
    expect(() => lineTotal(price, quantity)).toThrow(RangeError);
  });
});

describe("formatPrice", () => {
  test.each([
    [0, "PHP 0.00"],
    [5, "PHP 0.05"],
    [8550, "PHP 85.50"],
    [12000, "PHP 120.00"],
    [123450, "PHP 1,234.50"],
    [MAX_PRICE_CENTS, "PHP 1,000,000.00"],
    [-8550, "-PHP 85.50"],
  ])("%s centavos -> %s", (cents, text) => {
    expect(formatPrice(cents)).toBe(text);
  });
});

describe("parsePrice", () => {
  test.each([
    ["85.50", 8550],
    ["85.5", 8550],
    ["85", 8500],
    ["0.05", 5],
    [" 1,234.50 ", 123450],
    ["PHP 120.00", 12000],
    ["₱120", 12000],
    ["1000000", MAX_PRICE_CENTS],
  ])("%j -> %s centavos", (text, cents) => {
    expect(parsePrice(text)).toBe(cents);
  });

  test.each(["", "abc", "-5", "12.345", "1,23.00", "12,34", "1.2.3", "1000000.01", "1e5"])(
    "rejects %j",
    (text) => {
      expect(parsePrice(text)).toBeNull();
    },
  );
});

test("centsToInput round-trips through parsePrice", () => {
  for (const cents of [5, 8550, 12000, 123450]) {
    expect(parsePrice(centsToInput(cents))).toBe(cents);
  }
});
