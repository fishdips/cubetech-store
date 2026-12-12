// Read-only catalogue queries for the customer site.
//
// Rules applied here for every customer-facing read:
// - inactive products are never returned (assessment section 6)
// - active products with zero stock ARE returned; the UI shows them as Out of Stock
//
// Each function calls connection() first. With cacheComponents on, Next.js would otherwise try
// to bake these results into the page at build time; connection() marks them as per-request,
// so admin changes show up on the next refresh.
import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { type ListingFilters, MAX_LISTING_RESULTS, type SortOption } from "@/lib/domain/listing";
import { isSlug } from "@/lib/domain/slug";

const productCard = {
  id: true,
  slug: true,
  name: true,
  imageUrl: true,
  priceCents: true,
  stock: true,
  category: { select: { name: true, slug: true } },
} as const;

/** Categories with how many active products each has (for the sachet menu). */
export async function getCategories() {
  await connection();
  const categories = await db.category.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { products: { where: { isActive: true } } } },
    },
  });
  return categories.map(({ _count, ...category }) => ({
    ...category,
    productCount: _count.products,
  }));
}

/** Featured, active products for the store window. */
export async function getFeaturedProducts(limit = 4) {
  await connection();
  return db.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { id: "asc" },
    take: limit,
    select: productCard,
  });
}

/**
 * Each category with a few of its active products (for the home shelves). Goods not already in
 * the store window come first, then in-stock before sold-out; featured goods only fill a shelf
 * that would otherwise look half-empty.
 */
export async function getShelves(perShelf = 4) {
  await connection();
  return db.category.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { products: { where: { isActive: true } } } },
      products: {
        where: { isActive: true },
        orderBy: [{ isFeatured: "asc" }, { stock: "desc" }, { id: "asc" }],
        take: perShelf,
        select: productCard,
      },
    },
  });
}

const LISTING_ORDER: Record<SortOption, Prisma.ProductOrderByWithRelationInput[]> = {
  featured: [{ isFeatured: "desc" }, { id: "asc" }],
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  "price-asc": [{ priceCents: "asc" }, { id: "asc" }],
  "price-desc": [{ priceCents: "desc" }, { id: "asc" }],
};

/**
 * The product listing: active products matching the search text (case-insensitive, name only)
 * and category, in the chosen order. Filters must come from parseListingParams.
 * Prisma sends every value as a query parameter, so search text cannot change the SQL.
 */
export async function getProductListing(filters: ListingFilters) {
  await connection();
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (filters.q) where.name = { contains: filters.q, mode: "insensitive" };
  if (filters.category) where.category = { slug: filters.category };

  return db.product.findMany({
    where,
    orderBy: LISTING_ORDER[filters.sort],
    take: MAX_LISTING_RESULTS,
    select: productCard,
  });
}

/**
 * One product for its detail page, active or not: the page decides what an inactive product
 * shows (a "no longer available" notice, never a price or an add-to-cart button). Returns null
 * for a malformed or unknown slug. cache() lets the page and its metadata share one query.
 */
export const getProductBySlug = cache(async (slug: string) => {
  await connection();
  if (!isSlug(slug)) return null;
  return db.product.findUnique({
    where: { slug },
    select: {
      ...productCard,
      description: true,
      isActive: true,
      category: { select: { id: true, name: true, slug: true } },
    },
  });
});

/** Up to three other active products from the same category (assessment section 7). */
export async function getRelatedProducts(categoryId: number, excludeProductId: number, limit = 3) {
  await connection();
  return db.product.findMany({
    where: { isActive: true, categoryId, id: { not: excludeProductId } },
    orderBy: [{ isFeatured: "desc" }, { stock: "desc" }, { id: "asc" }],
    take: limit,
    select: productCard,
  });
}

export type ProductCardData = Awaited<ReturnType<typeof getFeaturedProducts>>[number];
