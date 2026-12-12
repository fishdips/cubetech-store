// Admin reads and writes for categories. Callers must have checked requireAdmin() first.
import "server-only";

import { connection } from "next/server";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { slugify } from "@/lib/domain/slug";
import { categoryNameKey } from "@/lib/domain/validation";

/** Longest slug the column holds, minus room for a "-2" suffix. */
const MAX_CATEGORY_SLUG = 70;

const isPrismaError = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

/** Every category with how many products it holds, inactive ones included. */
export async function listAdminCategories() {
  await connection();
  return db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { products: true } } },
  });
}

/**
 * Adds a category. Names are compared by nameKey (lower case, single spaces), which has a unique
 * index, so "coffee beans" can't be added next to "Coffee Beans" even by two requests at once.
 */
export async function createCategory(name: string): Promise<"created" | "duplicate"> {
  const nameKey = categoryNameKey(name);
  const base = slugify(name).slice(0, MAX_CATEGORY_SLUG).replace(/-+$/, "");
  for (let attempt = 1; ; attempt++) {
    const existing = await db.category.findMany({
      where: { OR: [{ nameKey }, { slug: { startsWith: base } }] },
      select: { nameKey: true, slug: true },
    });
    if (existing.some((category) => category.nameKey === nameKey)) return "duplicate";

    // Different names can give the same slug ("Mugs & Merch", "Mugs Merch").
    const taken = new Set(existing.map((category) => category.slug));
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

    try {
      await db.category.create({ data: { name, nameKey, slug } });
      return "created";
    } catch (error) {
      // Someone took the name or slug a moment ago: look again to find out which.
      if (isPrismaError(error, "P2002") && attempt < 3) continue;
      throw error;
    }
  }
}

/** Renames a category. The slug stays, so links to the category keep working. */
export async function renameCategory(
  id: number,
  name: string,
): Promise<"renamed" | "duplicate" | "not-found"> {
  try {
    const { count } = await db.category.updateMany({
      where: { id },
      data: { name, nameKey: categoryNameKey(name) },
    });
    return count === 1 ? "renamed" : "not-found";
  } catch (error) {
    if (isPrismaError(error, "P2002")) return "duplicate";
    throw error;
  }
}

export type DeleteCategoryResult =
  { result: "deleted" | "not-found" } | { result: "in-use"; productCount: number };

/**
 * Deletes a category unless products are assigned to it. The foreign key (ON DELETE RESTRICT)
 * decides, so a product added at the same moment can't end up without a category.
 */
export async function deleteCategory(id: number): Promise<DeleteCategoryResult> {
  try {
    const { count } = await db.category.deleteMany({ where: { id } });
    return { result: count === 1 ? "deleted" : "not-found" };
  } catch (error) {
    if (!isPrismaError(error, "P2003")) throw error;
    return {
      result: "in-use",
      productCount: await db.product.count({ where: { categoryId: id } }),
    };
  }
}
