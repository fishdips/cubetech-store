// Seeds the Kapé Kanto catalogue.
//
//   npm run db:seed    add any missing categories/products (safe to run again; never
//                      overwrites changes made in the admin dashboard)
//   npm run db:reset   DELETE all orders, products and categories, then seed again.
//                      Asks for confirmation unless --yes is passed.
import "dotenv/config";

import { createInterface } from "node:readline/promises";

import { createPrismaClient } from "../src/lib/prisma-client";
import { categories, products } from "./seed-data";

const db = createPrismaClient();

const args = new Set(process.argv.slice(2));
const reset = args.has("--reset");
const skipConfirm = args.has("--yes");

async function confirmReset() {
  if (skipConfirm) return true;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(
    "This deletes ALL orders, products and categories in the database. Type 'reset' to continue: ",
  );
  rl.close();
  return answer.trim() === "reset";
}

async function wipe() {
  // One transaction: either everything is deleted or nothing is.
  // Order matters because of foreign keys: order lines -> orders -> products -> categories.
  await db.$transaction([
    db.orderItem.deleteMany(),
    db.order.deleteMany(),
    db.product.deleteMany(),
    db.category.deleteMany(),
  ]);
}

async function seed() {
  const categoryIds = new Map<string, number>();

  for (const c of categories) {
    // upsert with an empty update = "create if missing, otherwise leave it alone"
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { slug: c.slug, name: c.name, nameKey: c.name.trim().toLowerCase() },
    });
    categoryIds.set(c.slug, row.id);
  }

  let created = 0;
  for (const p of products) {
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) throw new Error(`Unknown category "${p.category}" for product ${p.slug}`);

    const existing = await db.product.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (existing) continue;

    await db.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        imageUrl: `/images/products/${p.imageFile ?? `${p.slug}.webp`}`,
        priceCents: p.priceCents,
        stock: p.stock,
        isActive: p.isActive ?? true,
        isFeatured: p.isFeatured ?? false,
        categoryId,
      },
    });
    created++;
  }

  const [categoryCount, productCount] = await Promise.all([
    db.category.count(),
    db.product.count(),
  ]);
  console.log(
    `Seed complete: ${created} product(s) added. Database now has ${categoryCount} categories and ${productCount} products.`,
  );
}

async function main() {
  if (reset) {
    if (!(await confirmReset())) {
      console.log("Reset cancelled. Nothing was changed.");
      return;
    }
    await wipe();
    console.log("Database wiped.");
  }
  await seed();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
