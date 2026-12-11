// Placing an order: the one place where stock goes down and orders are created.
//
// Everything happens in one database transaction, so an order and its stock changes are saved
// together or not at all. Stock is taken with a conditional update ("only if at least N are left
// and the price is still the one we checked"): if another order took the last units a moment
// earlier, the update matches no row and this order is refused instead of overselling.
import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { type OrderProblem, priceOrder } from "@/lib/domain/order";
import { generateOrderNumber, generatePublicToken, isPublicToken } from "@/lib/domain/order-number";
import type { CheckoutInput } from "@/lib/domain/validation";

class OrderRefused extends Error {
  constructor(readonly problems: OrderProblem[]) {
    super("order refused");
  }
}

const PRODUCT_FIELDS = {
  id: true,
  name: true,
  priceCents: true,
  stock: true,
  isActive: true,
} as const;

export type PlaceOrderResult =
  { ok: true; orderNumber: string; publicToken: string } | { ok: false; problems: OrderProblem[] };

/** Order numbers are short and random, so a clash is possible (rarely): retry with a new one. */
const MAX_ATTEMPTS = 3;

export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  // Lock products in id order so two orders sharing products can't deadlock each other.
  const items = [...input.items].sort((a, b) => a.productId - b.productId);
  const ids = items.map((item) => item.productId);

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await db.$transaction(async (tx) => {
        const products = await tx.product.findMany({
          where: { id: { in: ids } },
          select: PRODUCT_FIELDS,
        });
        const priced = priceOrder(items, products);
        if (!priced.ok) throw new OrderRefused(priced.problems);

        for (const line of priced.lines) {
          const { count } = await tx.product.updateMany({
            where: {
              id: line.productId,
              isActive: true,
              priceCents: line.unitPriceCents,
              stock: { gte: line.quantity },
            },
            data: { stock: { decrement: line.quantity } },
          });
          if (count !== 1) {
            // Changed between our read and our update (another order or an admin edit).
            const now = await tx.product.findUnique({
              where: { id: line.productId },
              select: PRODUCT_FIELDS,
            });
            const recheck = priceOrder([{ ...line }], now ? [now] : []);
            throw new OrderRefused(
              recheck.ok
                ? [{ kind: "unavailable", productId: line.productId, name: line.productName }]
                : recheck.problems,
            );
          }
        }

        return {
          ok: true as const,
          ...(await tx.order.create({
            data: {
              orderNumber: generateOrderNumber(),
              publicToken: generatePublicToken(),
              customerName: input.customerName,
              customerEmail: input.email,
              customerPhone: input.phone,
              deliveryAddress: input.address,
              paymentMethod: input.paymentMethod,
              notes: input.notes ?? null,
              totalCents: priced.totalCents,
              items: { create: priced.lines },
            },
            select: { orderNumber: true, publicToken: true },
          })),
        };
      });
    } catch (error) {
      if (error instanceof OrderRefused) return { ok: false, problems: error.problems };
      const clash =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt < MAX_ATTEMPTS;
      if (clash) continue;
      throw error;
    }
  }
  throw new Error("unreachable");
}

/**
 * The order behind a confirmation link, or null. The token is checked for shape first, so junk
 * from the URL never reaches the database. Only what the confirmation page shows is selected
 * (the assessment asks for the customer's details there, so the customer can check them).
 */
export const getOrderByToken = cache(async (token: string) => {
  await connection();
  if (!isPublicToken(token)) return null;
  return db.order.findUnique({
    where: { publicToken: token },
    select: {
      orderNumber: true,
      customerName: true,
      customerEmail: true,
      customerPhone: true,
      deliveryAddress: true,
      paymentMethod: true,
      status: true,
      totalCents: true,
      createdAt: true,
      items: {
        orderBy: { id: "asc" },
        select: {
          productId: true,
          productName: true,
          unitPriceCents: true,
          quantity: true,
          lineTotalCents: true,
        },
      },
    },
  });
});
