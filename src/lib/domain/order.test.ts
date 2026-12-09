import { describe, expect, test } from "vitest";

import { orderProblemText, priceOrder } from "./order";

const product = (
  id: number,
  over: Partial<{ priceCents: number; stock: number; isActive: boolean }> = {},
) => ({
  id,
  name: `Product ${id}`,
  priceCents: 52000,
  stock: 10,
  isActive: true,
  ...over,
});
const item = (productId: number, quantity = 1, unitPriceCents = 52000) => ({
  productId,
  quantity,
  unitPriceCents,
});

describe("priceOrder", () => {
  test("builds lines from database names and prices, with the total", () => {
    const result = priceOrder(
      [item(1, 2), item(2, 1, 8550)],
      [product(1), product(2, { priceCents: 8550 })],
    );
    expect(result).toEqual({
      ok: true,
      lines: [
        {
          productId: 1,
          productName: "Product 1",
          unitPriceCents: 52000,
          quantity: 2,
          lineTotalCents: 104000,
        },
        {
          productId: 2,
          productName: "Product 2",
          unitPriceCents: 8550,
          quantity: 1,
          lineTotalCents: 8550,
        },
      ],
      totalCents: 112550,
    });
  });

  test("a missing or inactive product is unavailable", () => {
    const result = priceOrder([item(1), item(2)], [product(2, { isActive: false })]);
    expect(result).toEqual({
      ok: false,
      problems: [
        { kind: "unavailable", productId: 1, name: null },
        { kind: "unavailable", productId: 2, name: "Product 2" },
      ],
    });
  });

  test("not enough stock", () => {
    const result = priceOrder([item(1, 5)], [product(1, { stock: 3 })]);
    expect(result).toEqual({
      ok: false,
      problems: [{ kind: "insufficient-stock", productId: 1, name: "Product 1", available: 3 }],
    });
  });

  test("exactly the stock is fine", () => {
    expect(priceOrder([item(1, 3)], [product(1, { stock: 3 })]).ok).toBe(true);
  });

  test("a price the shopper didn't see is refused, even a lower one", () => {
    const higher = priceOrder([item(1, 1, 50000)], [product(1)]);
    const lower = priceOrder([item(1, 1, 60000)], [product(1)]);
    expect(higher.ok).toBe(false);
    expect(lower.ok).toBe(false);
    if (!higher.ok)
      expect(higher.problems[0]).toMatchObject({
        kind: "price-changed",
        seenCents: 50000,
        currentCents: 52000,
      });
  });

  test("reports every problem at once", () => {
    const result = priceOrder([item(1, 99), item(2), item(3, 1, 1)], [product(1), product(3)]);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.problems.map((p) => p.kind)).toEqual([
        "insufficient-stock",
        "unavailable",
        "price-changed",
      ]);
  });
});

describe("orderProblemText", () => {
  test.each([
    [{ kind: "unavailable", productId: 1, name: null }, "An item is no longer available."],
    [{ kind: "insufficient-stock", productId: 1, name: "Mug", available: 0 }, "Mug just sold out."],
    [
      { kind: "insufficient-stock", productId: 1, name: "Mug", available: 1 },
      "Only 1 of Mug is left.",
    ],
    [
      { kind: "insufficient-stock", productId: 1, name: "Mug", available: 2 },
      "Only 2 of Mug are left.",
    ],
    [
      { kind: "price-changed", productId: 1, name: "Mug", seenCents: 35000, currentCents: 36000 },
      "Mug now costs PHP 360.00 (you saw PHP 350.00).",
    ],
  ] as const)("%j", (problem, text) => {
    expect(orderProblemText(problem)).toBe(text);
  });
});
