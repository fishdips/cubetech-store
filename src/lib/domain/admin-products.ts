// Admin product list rules: the displayed status of a product and the list filters, read from
// the URL. As in the store listing, unexpected values fall back to "no filter".
import { parseListingParams } from "@/lib/domain/listing";

/** Availability is derived (assessment section 12): active with zero stock is "Out of Stock". */
export const PRODUCT_STATUSES = ["active", "out-of-stock", "inactive"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  active: "Active",
  "out-of-stock": "Out of Stock",
  inactive: "Inactive",
};

export function productStatus(product: { isActive: boolean; stock: number }): ProductStatus {
  if (!product.isActive) return "inactive";
  return product.stock > 0 ? "active" : "out-of-stock";
}

/** Messages after an action that ends on the list. Only these can be shown, never URL text. */
export const PRODUCT_NOTICES = {
  created: "Product added.",
  updated: "Changes saved.",
  deleted: "Product deleted.",
  deactivated: "Product marked inactive. It no longer shows in the store.",
} as const;
export type ProductNotice = keyof typeof PRODUCT_NOTICES;

export type AdminProductFilters = {
  q: string;
  category: string | null;
  status: ProductStatus | null;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function parseAdminProductParams(params: RawParams): AdminProductFilters {
  const { q, category } = parseListingParams(params);
  const status = first(params.status);
  return { q, category, status: PRODUCT_STATUSES.find((known) => known === status) ?? null };
}

export function parseProductNotice(params: RawParams): string | null {
  const notice = first(params.notice);
  return notice && Object.hasOwn(PRODUCT_NOTICES, notice)
    ? PRODUCT_NOTICES[notice as ProductNotice]
    : null;
}

/** "15" -> 15; anything that isn't a plain positive id -> null. */
export function parseProductId(value: unknown): number | null {
  return typeof value === "string" && /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}
