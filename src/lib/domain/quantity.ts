// How many of one product a shopper may pick. Used by the quantity picker on the product page
// and by the cart; the server applies the same limits again when an order is placed.
import { LIMITS } from "./validation";

/** Most units of this product one order may hold: the stock, capped by the per-order limit. */
export function maxOrderable(stock: number): number {
  if (!Number.isFinite(stock) || stock <= 0) return 0;
  return Math.min(Math.floor(stock), LIMITS.maxQuantityPerLine);
}

/**
 * Brings any requested quantity into range: at least 1, at most maxOrderable(stock), whole
 * numbers only. Returns 0 only when the product can't be ordered at all.
 */
export function clampQuantity(requested: number, stock: number): number {
  const max = maxOrderable(stock);
  if (max === 0) return 0;
  if (!Number.isFinite(requested)) return 1;
  return Math.min(Math.max(Math.floor(requested), 1), max);
}
