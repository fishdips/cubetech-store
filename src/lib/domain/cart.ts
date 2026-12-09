// The shopping cart's rules, as pure functions over a list of lines. The browser keeps the
// cart in localStorage; these functions decide what goes in it. Nothing here is trusted by the
// server: placing an order re-checks products, prices and stock (batch 3.1).
import { z } from "zod";

import { MAX_PRICE_CENTS } from "./money";
import { maxOrderable } from "./quantity";
import { LIMITS } from "./validation";

/** localStorage key; the version suffix lets a future format ignore old carts safely. */
export const CART_STORAGE_KEY = "kape-kanto:cart:v1";

export type CartItem = {
  productId: number;
  quantity: number;
  /** the price the shopper last saw; checkout compares it with the database */
  unitPriceCents: number;
};

const storedItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(LIMITS.maxQuantityPerLine),
  unitPriceCents: z.number().int().positive().max(MAX_PRICE_CENTS),
});

/**
 * Reads a stored cart. Storage can hold anything (old formats, hand edits, another site's
 * data), so invalid lines are dropped, duplicates merged and the line count capped. Never throws.
 */
export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const items: CartItem[] = [];
  for (const entry of data) {
    const parsed = storedItemSchema.safeParse(entry);
    if (!parsed.success) continue;
    const existing = items.find((item) => item.productId === parsed.data.productId);
    if (existing) {
      existing.quantity = Math.min(
        existing.quantity + parsed.data.quantity,
        LIMITS.maxQuantityPerLine,
      );
    } else if (items.length < LIMITS.maxLinesPerOrder) {
      items.push({ ...parsed.data });
    }
  }
  return items;
}

export type AddOutcome =
  /** all requested units were added */
  | "added"
  /** some were added, but the line reached the stock or per-order limit */
  | "limited"
  /** nothing added: the line was already at its limit */
  | "at-limit"
  /** nothing added: the cart already has the most different products an order may hold */
  | "cart-full"
  /** nothing added: the product is sold out */
  | "sold-out";

/**
 * Adds units of a product. Adding a product that is already in the cart grows its line instead
 * of making a second one, and a line never exceeds the stock or the per-order limit.
 */
export function addItem(
  items: readonly CartItem[],
  add: { productId: number; quantity: number; unitPriceCents: number; stock: number },
): { items: CartItem[]; added: number; outcome: AddOutcome } {
  const max = maxOrderable(add.stock);
  if (max === 0) return { items: [...items], added: 0, outcome: "sold-out" };

  const requested = Math.max(1, Math.floor(add.quantity));
  const existing = items.find((item) => item.productId === add.productId);
  if (!existing && items.length >= LIMITS.maxLinesPerOrder) {
    return { items: [...items], added: 0, outcome: "cart-full" };
  }

  const current = existing?.quantity ?? 0;
  const target = Math.min(current + requested, max);
  const added = Math.max(target - current, 0);
  const outcome: AddOutcome = added === 0 ? "at-limit" : added < requested ? "limited" : "added";

  const line = {
    productId: add.productId,
    quantity: Math.max(target, current),
    unitPriceCents: add.unitPriceCents,
  };
  const next = existing
    ? items.map((item) => (item.productId === add.productId ? line : item))
    : [...items, line];
  return { items: next, added, outcome };
}

/** Sets a line's quantity, kept between 1 and what can be ordered. */
export function setItemQuantity(
  items: readonly CartItem[],
  productId: number,
  quantity: number,
  stock: number,
): CartItem[] {
  const max = maxOrderable(stock);
  if (max === 0) return removeItem(items, productId);
  const clamped = Number.isFinite(quantity) ? Math.min(Math.max(Math.floor(quantity), 1), max) : 1;
  return items.map((item) =>
    item.productId === productId ? { ...item, quantity: clamped } : item,
  );
}

export function removeItem(items: readonly CartItem[], productId: number): CartItem[] {
  return items.filter((item) => item.productId !== productId);
}

/** Total units, for the badge on the Cart button. */
export function itemCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export type CurrentProduct = {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
  isActive: boolean;
};

export type CartNotice =
  | { kind: "unavailable"; productId: number; name: string | null }
  | { kind: "sold-out"; productId: number; name: string }
  | { kind: "reduced"; productId: number; name: string; quantity: number }
  | { kind: "price-changed"; productId: number; name: string; fromCents: number; toCents: number };

/**
 * Brings a stored cart up to date with the store's current products: drops goods that are gone,
 * inactive or sold out; lowers quantities above the stock; takes the current price. Every change
 * comes with a notice, so the shopper is told rather than surprised at checkout.
 */
export function reconcileCart(
  items: readonly CartItem[],
  products: readonly CurrentProduct[],
): { items: CartItem[]; notices: CartNotice[] } {
  const byId = new Map(products.map((product) => [product.id, product]));
  const next: CartItem[] = [];
  const notices: CartNotice[] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || !product.isActive) {
      notices.push({ kind: "unavailable", productId: item.productId, name: product?.name ?? null });
      continue;
    }
    const max = maxOrderable(product.stock);
    if (max === 0) {
      notices.push({ kind: "sold-out", productId: item.productId, name: product.name });
      continue;
    }
    let quantity = item.quantity;
    if (quantity > max) {
      quantity = max;
      notices.push({ kind: "reduced", productId: item.productId, name: product.name, quantity });
    }
    if (product.priceCents !== item.unitPriceCents) {
      notices.push({
        kind: "price-changed",
        productId: item.productId,
        name: product.name,
        fromCents: item.unitPriceCents,
        toCents: product.priceCents,
      });
    }
    next.push({ productId: item.productId, quantity, unitPriceCents: product.priceCents });
  }
  return { items: next, notices };
}
