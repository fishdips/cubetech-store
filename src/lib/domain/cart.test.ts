import { describe, expect, test } from "vitest";

import {
  addItem,
  type CartItem,
  itemCount,
  parseStoredCart,
  reconcileCart,
  removeItem,
  setItemQuantity,
} from "./cart";
import { LIMITS } from "./validation";

const line = (productId: number, quantity = 1, unitPriceCents = 42000): CartItem => ({
  productId,
  quantity,
  unitPriceCents,
});

describe("parseStoredCart", () => {
  test("empty, missing or broken storage gives an empty cart", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart("")).toEqual([]);
    expect(parseStoredCart("{not json")).toEqual([]);
    expect(parseStoredCart('{"productId":1}')).toEqual([]);
  });

  test("keeps valid lines", () => {
    expect(parseStoredCart(JSON.stringify([line(1, 2), line(2)]))).toEqual([line(1, 2), line(2)]);
  });

  test("drops invalid lines and keeps the rest", () => {
    const raw = JSON.stringify([
      line(1),
      { productId: "2", quantity: 1, unitPriceCents: 100 },
      { productId: 3, quantity: 0, unitPriceCents: 100 },
      { productId: 4, quantity: 1.5, unitPriceCents: 100 },
      { productId: 5, quantity: 999, unitPriceCents: 100 },
      { productId: 6, quantity: 1, unitPriceCents: -1 },
      null,
      line(7),
    ]);
    expect(parseStoredCart(raw)).toEqual([line(1), line(7)]);
  });

  test("merges duplicate products, capped at the per-order limit", () => {
    const raw = JSON.stringify([line(1, 8), line(1, 8)]);
    expect(parseStoredCart(raw)).toEqual([line(1, LIMITS.maxQuantityPerLine)]);
  });

  test("keeps at most the line limit", () => {
    const raw = JSON.stringify(Array.from({ length: 30 }, (_, i) => line(i + 1)));
    expect(parseStoredCart(raw)).toHaveLength(LIMITS.maxLinesPerOrder);
  });
});

describe("addItem", () => {
  test("adds a new product as a new line", () => {
    const result = addItem([], { productId: 1, quantity: 2, unitPriceCents: 42000, stock: 20 });
    expect(result).toEqual({ items: [line(1, 2)], added: 2, outcome: "added" });
  });

  test("adding the same product again grows its line (no duplicates)", () => {
    const result = addItem([line(1, 2)], {
      productId: 1,
      quantity: 3,
      unitPriceCents: 42000,
      stock: 20,
    });
    expect(result.items).toEqual([line(1, 5)]);
    expect(result.outcome).toBe("added");
  });

  test("stops at the stock and says it was limited", () => {
    const result = addItem([line(1, 4)], {
      productId: 1,
      quantity: 5,
      unitPriceCents: 42000,
      stock: 6,
    });
    expect(result).toEqual({ items: [line(1, 6)], added: 2, outcome: "limited" });
  });

  test("stops at the per-order limit", () => {
    const result = addItem([line(1, 9)], {
      productId: 1,
      quantity: 5,
      unitPriceCents: 42000,
      stock: 500,
    });
    expect(result.items).toEqual([line(1, LIMITS.maxQuantityPerLine)]);
    expect(result.added).toBe(1);
  });

  test("adds nothing to a line already at its limit", () => {
    const result = addItem([line(1, 6)], {
      productId: 1,
      quantity: 1,
      unitPriceCents: 42000,
      stock: 6,
    });
    expect(result).toEqual({ items: [line(1, 6)], added: 0, outcome: "at-limit" });
  });

  test("refuses sold-out goods", () => {
    const result = addItem([], { productId: 1, quantity: 1, unitPriceCents: 42000, stock: 0 });
    expect(result).toEqual({ items: [], added: 0, outcome: "sold-out" });
  });

  test("refuses a new product when the cart has the most lines an order may hold", () => {
    const full = Array.from({ length: LIMITS.maxLinesPerOrder }, (_, i) => line(i + 1));
    const result = addItem(full, { productId: 99, quantity: 1, unitPriceCents: 100, stock: 5 });
    expect(result.outcome).toBe("cart-full");
    expect(result.items).toHaveLength(LIMITS.maxLinesPerOrder);
  });

  test("a full cart still lets an existing line grow", () => {
    const full = Array.from({ length: LIMITS.maxLinesPerOrder }, (_, i) => line(i + 1));
    expect(
      addItem(full, { productId: 1, quantity: 1, unitPriceCents: 42000, stock: 5 }).outcome,
    ).toBe("added");
  });

  test("keeps the latest price the shopper saw", () => {
    const result = addItem([line(1, 1, 40000)], {
      productId: 1,
      quantity: 1,
      unitPriceCents: 42000,
      stock: 5,
    });
    expect(result.items[0].unitPriceCents).toBe(42000);
  });
});

describe("setItemQuantity and removeItem", () => {
  test("clamps between 1 and what can be ordered", () => {
    expect(setItemQuantity([line(1, 2)], 1, 0, 20)).toEqual([line(1, 1)]);
    expect(setItemQuantity([line(1, 2)], 1, 50, 6)).toEqual([line(1, 6)]);
    expect(setItemQuantity([line(1, 2)], 1, 4, 20)).toEqual([line(1, 4)]);
  });

  test("a sold-out product leaves the cart", () => {
    expect(setItemQuantity([line(1, 2), line(2)], 1, 1, 0)).toEqual([line(2)]);
  });

  test("removeItem takes the line out", () => {
    expect(removeItem([line(1), line(2)], 1)).toEqual([line(2)]);
  });

  test("itemCount adds up the units", () => {
    expect(itemCount([line(1, 2), line(2, 3)])).toBe(5);
    expect(itemCount([])).toBe(0);
  });
});

describe("reconcileCart", () => {
  const product = (
    id: number,
    over: Partial<{ priceCents: number; stock: number; isActive: boolean }> = {},
  ) => ({
    id,
    name: `Product ${id}`,
    priceCents: 42000,
    stock: 20,
    isActive: true,
    ...over,
  });

  test("an up-to-date cart is unchanged, with no notices", () => {
    expect(reconcileCart([line(1, 2)], [product(1)])).toEqual({ items: [line(1, 2)], notices: [] });
  });

  test("removes missing and inactive products", () => {
    const result = reconcileCart(
      [line(1), line(2), line(3)],
      [product(2, { isActive: false }), product(3)],
    );
    expect(result.items).toEqual([line(3)]);
    expect(result.notices).toEqual([
      { kind: "unavailable", productId: 1, name: null },
      { kind: "unavailable", productId: 2, name: "Product 2" },
    ]);
  });

  test("removes sold-out products", () => {
    const result = reconcileCart([line(1)], [product(1, { stock: 0 })]);
    expect(result.items).toEqual([]);
    expect(result.notices[0].kind).toBe("sold-out");
  });

  test("lowers a quantity above the stock", () => {
    const result = reconcileCart([line(1, 8)], [product(1, { stock: 3 })]);
    expect(result.items).toEqual([line(1, 3)]);
    expect(result.notices).toEqual([
      { kind: "reduced", productId: 1, name: "Product 1", quantity: 3 },
    ]);
  });

  test("takes the current price and says it changed", () => {
    const result = reconcileCart([line(1, 1, 40000)], [product(1, { priceCents: 45000 })]);
    expect(result.items).toEqual([line(1, 1, 45000)]);
    expect(result.notices).toEqual([
      { kind: "price-changed", productId: 1, name: "Product 1", fromCents: 40000, toCents: 45000 },
    ]);
  });
});
