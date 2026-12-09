import { expect, test } from "vitest";

import { LOW_STOCK_THRESHOLD, stockLabel, stockStatus } from "./stock";

test.each([
  [0, "out", "Out of stock"],
  [1, "low", "Only 1 left"],
  [LOW_STOCK_THRESHOLD, "low", `Only ${LOW_STOCK_THRESHOLD} left`],
  [LOW_STOCK_THRESHOLD + 1, "in-stock", `${LOW_STOCK_THRESHOLD + 1} in stock`],
  [50, "in-stock", "50 in stock"],
])("stock %s -> %s (%s)", (stock, status, label) => {
  expect(stockStatus(stock)).toBe(status);
  expect(stockLabel(stock)).toBe(label);
});
