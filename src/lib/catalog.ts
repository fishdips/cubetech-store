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

import { db } from "@/lib/db";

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
 * Each category with a few of its active products, in-stock first (for the home shelves).
 * `excludeIds` keeps goods already shown in the store window from appearing twice.
 */
export async function getShelves(perShelf = 4, excludeIds: number[] = []) {
  await connection();
  return db.category.findMany({
    orderBy: { id: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { products: { where: { isActive: true } } } },
      products: {
        where: { isActive: true, id: { notIn: excludeIds } },
        orderBy: [{ stock: "desc" }, { id: "asc" }],
        take: perShelf,
        select: productCard,
      },
    },
  });
}

export type ProductCardData = Awaited<ReturnType<typeof getFeaturedProducts>>[number];
