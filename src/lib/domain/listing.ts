// Filters for the product listing (/products), read from the URL.
//
// The URL is user input: anyone can type /products?sort=<anything>. Every value is cleaned
// here, and anything unexpected falls back to a safe default instead of erroring, so a mangled
// link still shows a useful page and no raw text reaches the database query.
import { z } from "zod";

/** Longest search text we act on; longer input is cut, not rejected. */
export const MAX_SEARCH_LENGTH = 60;

/** Most products one listing page returns (the catalogue is small; this caps abuse). */
export const MAX_LISTING_RESULTS = 60;

export const SORT_OPTIONS = ["featured", "newest", "price-asc", "price-desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const DEFAULT_SORT: SortOption = "featured";

export const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured first",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

export type ListingFilters = {
  /** search text, trimmed and capped; "" means no search */
  q: string;
  /** category slug, or null for all categories */
  category: string | null;
  sort: SortOption;
};

type RawParams = Record<string, string | string[] | undefined>;

// ?q=a&q=b arrives as an array: use the first value.
const firstValue = z.preprocess(
  (value) => (Array.isArray(value) ? value[0] : value),
  z.string().optional().catch(undefined),
);

const searchText = firstValue.transform((value) =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_SEARCH_LENGTH).trim(),
);

// Slugs are lower-case letters, digits and single hyphens (see prisma/seed-data.ts).
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const categorySlug = firstValue.transform((value) => {
  const slug = value?.trim().toLowerCase();
  return slug && slug.length <= 80 && SLUG_PATTERN.test(slug) ? slug : null;
});

const sortOption = firstValue.transform((value): SortOption =>
  SORT_OPTIONS.includes(value as SortOption) ? (value as SortOption) : DEFAULT_SORT,
);

const listingParamsSchema = z.object({
  q: searchText,
  category: categorySlug,
  sort: sortOption,
});

/** Turns raw search params into safe filters. Never throws. */
export function parseListingParams(params: RawParams): ListingFilters {
  return listingParamsSchema.parse(params);
}

/** True when the shopper has narrowed the list in any way (search or category). */
export function isFiltered(filters: ListingFilters): boolean {
  return filters.q !== "" || filters.category !== null;
}

/** Builds a /products link, leaving defaults out so URLs stay short and shareable. */
export function listingHref(filters: Partial<ListingFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.sort && filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}
