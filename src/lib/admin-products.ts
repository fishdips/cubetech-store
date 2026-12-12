// Admin reads and writes for products. Callers must have checked requireAdmin() first.
import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { AdminProductFilters, ProductStatus } from "@/lib/domain/admin-products";
import { slugify } from "@/lib/domain/slug";
import type { ProductInput } from "@/lib/domain/validation";

/** A safety cap for the list; the catalogue is small. */
export const MAX_LISTED_PRODUCTS = 300;

// The same definitions as productStatus(), written as database filters.
const STATUS_WHERE: Record<ProductStatus, Prisma.ProductWhereInput> = {
  active: { isActive: true, stock: { gt: 0 } },
  "out-of-stock": { isActive: true, stock: 0 },
  inactive: { isActive: false },
};

export async function listAdminProducts(filters: AdminProductFilters) {
  await connection();
  return db.product.findMany({
    where: {
      ...(filters.q ? { name: { contains: filters.q, mode: "insensitive" } } : {}),
      ...(filters.category ? { category: { slug: filters.category } } : {}),
      ...(filters.status ? STATUS_WHERE[filters.status] : {}),
    },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    take: MAX_LISTED_PRODUCTS,
    select: {
      id: true,
      name: true,
      imageUrl: true,
      priceCents: true,
      stock: true,
      isActive: true,
      isFeatured: true,
      category: { select: { name: true } },
    },
  });
}

export async function listCategoryOptions() {
  await connection();
  return db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}

export const getAdminProduct = cache(async (id: number) => {
  await connection();
  return db.product.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      imageUrl: true,
      categoryId: true,
      priceCents: true,
      stock: true,
      isActive: true,
      isFeatured: true,
    },
  });
});

const isPrismaError = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export type SaveProductResult =
  | { ok: true }
  | { ok: false; reason: "not-found" | "category-gone" }
  | { ok: false; reason: "stock-changed"; currentStock: number };

/** Adds a product. Its slug (the store URL) comes from the name, with "-2", "-3"… if taken. */
export async function createProduct(input: ProductInput): Promise<SaveProductResult> {
  const base = slugify(input.name);
  for (let attempt = 1; ; attempt++) {
    const taken = new Set(
      (
        await db.product.findMany({
          where: { slug: { startsWith: base } },
          select: { slug: true },
        })
      ).map((product) => product.slug),
    );
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

    try {
      await db.product.create({ data: { ...input, slug } });
      return { ok: true };
    } catch (error) {
      if (isPrismaError(error, "P2003")) return { ok: false, reason: "category-gone" };
      // Another product took the slug a moment ago: look again.
      if (isPrismaError(error, "P2002") && attempt < 3) continue;
      throw error;
    }
  }
}

/**
 * Saves edits. The slug stays the same, so links to the product keep working after a rename.
 *
 * Stock needs care: orders lower it while the form is open. If the admin didn't touch the stock
 * field it is left out of the update; if they did, the update only matches while stock is still
 * the number they saw. Otherwise a save would silently undo the sale.
 */
export async function updateProduct(
  id: number,
  input: ProductInput,
  seenStock: number,
): Promise<SaveProductResult> {
  const { stock, ...fields } = input;
  const stockEdited = stock !== seenStock;
  try {
    const { count } = await db.product.updateMany({
      where: { id, ...(stockEdited ? { stock: seenStock } : {}) },
      data: { ...fields, ...(stockEdited ? { stock } : {}) },
    });
    if (count === 1) return { ok: true };
  } catch (error) {
    if (isPrismaError(error, "P2003")) return { ok: false, reason: "category-gone" };
    throw error;
  }
  const current = await db.product.findUnique({ where: { id }, select: { stock: true } });
  if (!current) return { ok: false, reason: "not-found" };
  return { ok: false, reason: "stock-changed", currentStock: current.stock };
}

/**
 * Deletes a product unless an order refers to it. There is no "is it in an order?" query first:
 * the foreign key (ON DELETE RESTRICT) decides inside the delete itself, so an order placed at
 * the same moment can't slip through.
 */
export async function deleteProduct(id: number): Promise<"deleted" | "in-use" | "not-found"> {
  try {
    const { count } = await db.product.deleteMany({ where: { id } });
    return count === 1 ? "deleted" : "not-found";
  } catch (error) {
    if (isPrismaError(error, "P2003")) return "in-use";
    throw error;
  }
}

export async function deactivateProduct(id: number): Promise<boolean> {
  const { count } = await db.product.updateMany({ where: { id }, data: { isActive: false } });
  return count === 1;
}
