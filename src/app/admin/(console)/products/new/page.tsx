import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/product-form";
import { listCategoryOptions } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct() {
  await requireAdmin();
  return <ProductForm categories={await listCategoryOptions()} />;
}

export default function NewProductPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <h1 className="text-2xl font-extrabold">Add product</h1>
      <Suspense
        fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-96 max-w-3xl rounded-md" />}
      >
        <NewProduct />
      </Suspense>
    </main>
  );
}
