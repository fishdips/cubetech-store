import { describe, expect, test } from "vitest";

import { clampQuantity, maxOrderable } from "./quantity";
import { LIMITS } from "./validation";

describe("maxOrderable", () => {
  test.each([
    [0, 0],
    [-3, 0],
    [Number.NaN, 0],
    [1, 1],
    [7, 7],
    [LIMITS.maxQuantityPerLine, LIMITS.maxQuantityPerLine],
    [500, LIMITS.maxQuantityPerLine],
  ])("stock %s -> up to %s", (stock, max) => {
    expect(maxOrderable(stock)).toBe(max);
  });
});

describe("clampQuantity", () => {
  test("keeps a quantity that is in range", () => {
    expect(clampQuantity(3, 20)).toBe(3);
  });

  test("raises zero or negative to 1", () => {
    expect(clampQuantity(0, 20)).toBe(1);
    expect(clampQuantity(-5, 20)).toBe(1);
  });

  test("caps at the stock", () => {
    expect(clampQuantity(8, 3)).toBe(3);
  });

  test("caps at the per-order limit even with plenty of stock", () => {
    expect(clampQuantity(99, 500)).toBe(LIMITS.maxQuantityPerLine);
  });

  test("drops fractions and treats junk as 1", () => {
    expect(clampQuantity(2.9, 20)).toBe(2);
    expect(clampQuantity(Number.NaN, 20)).toBe(1);
    expect(clampQuantity(Number.POSITIVE_INFINITY, 20)).toBe(1);
  });

  test("is 0 when the product is sold out", () => {
    expect(clampQuantity(1, 0)).toBe(0);
  });
});
