// How stock is described to shoppers. Availability is derived, never stored
// (assessment section 12): an active product with zero stock is "Out of Stock".

/** At or below this many units the label warns that few are left. */
export const LOW_STOCK_THRESHOLD = 5;

export type StockStatus = "in-stock" | "low" | "out";

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out";
  if (stock <= LOW_STOCK_THRESHOLD) return "low";
  return "in-stock";
}

export function stockLabel(stock: number): string {
  switch (stockStatus(stock)) {
    case "out":
      return "Out of stock";
    case "low":
      return `Only ${stock} left`;
    case "in-stock":
      return `${stock} in stock`;
  }
}
