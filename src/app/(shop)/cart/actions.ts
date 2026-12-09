"use server";

// Current details of the products in a shopper's cart. The cart lives in the browser and may be
// days old, so the cart page asks for today's names, prices and stock before showing totals.
// Like every server action this is a public endpoint: input is validated and capped, and only
// public catalogue fields come back.
import { z } from "zod";

import { db } from "@/lib/db";
import { LIMITS } from "@/lib/domain/validation";

const idsSchema = z.array(z.number().int().positive()).max(LIMITS.maxLinesPerOrder);

export type CartProduct = {
  id: number;
  isActive: boolean;
  name: string;
  slug: string;
  imageUrl: string;
  priceCents: number;
  stock: number;
};

export async function getCartProducts(ids: unknown): Promise<CartProduct[]> {
  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success || parsed.data.length === 0) return [];

  const products = await db.product.findMany({
    where: { id: { in: parsed.data } },
    select: {
      id: true,
      isActive: true,
      name: true,
      slug: true,
      imageUrl: true,
      priceCents: true,
      stock: true,
    },
  });
  // Retired products only need a name (for "no longer sold"); their price and stock stay private.
  return products.map((product) =>
    product.isActive ? product : { ...product, priceCents: 0, stock: 0 },
  );
}
