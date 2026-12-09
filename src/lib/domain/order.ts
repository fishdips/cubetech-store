// Building an order from a submitted cart. The cart came from the browser, so only its product
// ids and quantities are used; names and prices come from the database. If anything differs
// from what the shopper saw (gone, not enough stock, new price) the order is not placed and the
// shopper is told exactly what changed, so they are never charged something they didn't agree to.
import { formatPrice, lineTotal } from "./money";
import type { CartLine } from "./validation";

export type OrderProduct = {
  id: number;
  name: string;
  priceCents: number;
  stock: number;
  isActive: boolean;
};

export type OrderLine = {
  productId: number;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
};

export type OrderProblem =
  | { kind: "unavailable"; productId: number; name: string | null }
  | { kind: "insufficient-stock"; productId: number; name: string; available: number }
  | {
      kind: "price-changed";
      productId: number;
      name: string;
      seenCents: number;
      currentCents: number;
    };

export type PricedOrder =
  { ok: true; lines: OrderLine[]; totalCents: number } | { ok: false; problems: OrderProblem[] };

/** Checks every line against the current products; all problems are reported at once. */
export function priceOrder(
  items: readonly CartLine[],
  products: readonly OrderProduct[],
): PricedOrder {
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines: OrderLine[] = [];
  const problems: OrderProblem[] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product || !product.isActive) {
      problems.push({
        kind: "unavailable",
        productId: item.productId,
        name: product?.name ?? null,
      });
      continue;
    }
    if (product.stock < item.quantity) {
      problems.push({
        kind: "insufficient-stock",
        productId: product.id,
        name: product.name,
        available: product.stock,
      });
      continue;
    }
    if (product.priceCents !== item.unitPriceCents) {
      problems.push({
        kind: "price-changed",
        productId: product.id,
        name: product.name,
        seenCents: item.unitPriceCents,
        currentCents: product.priceCents,
      });
      continue;
    }
    lines.push({
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: item.quantity,
      lineTotalCents: lineTotal(product.priceCents, item.quantity),
    });
  }

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, lines, totalCents: lines.reduce((sum, line) => sum + line.lineTotalCents, 0) };
}

export function orderProblemText(problem: OrderProblem): string {
  switch (problem.kind) {
    case "unavailable":
      return `${problem.name ?? "An item"} is no longer available.`;
    case "insufficient-stock":
      return problem.available === 0
        ? `${problem.name} just sold out.`
        : `Only ${problem.available} of ${problem.name} ${problem.available === 1 ? "is" : "are"} left.`;
    case "price-changed":
      return `${problem.name} now costs ${formatPrice(problem.currentCents)} (you saw ${formatPrice(problem.seenCents)}).`;
  }
}
