import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductForm } from "@/components/admin/product-form";
import { getAdminProduct, listCategoryOptions } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth";
import { parseProductId } from "@/lib/domain/admin-products";

export const metadata: Metadata = { title: "Edit product" };

type Props = PageProps<"/admin/products/[id]">;

async function EditProduct({ params }: { params: Props["params"] }) {
  await requireAdmin();
  const id = parseProductId((await params).id);
  const product = id === null ? null : await getAdminProduct(id);
  if (!product) notFound();

  return (
    <>
      <Link
        href={`/products/${product.slug}`}
        className="text-muted hover:text-ink inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4"
      >
        See it in the store
      </Link>
      <ProductForm product={product} categories={await listCategoryOptions()} />
    </>
  );
}

export default function EditProductPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <h1 className="text-2xl font-extrabold">Edit product</h1>
      <Suspense
        fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-96 max-w-3xl rounded-md" />}
      >
        <EditProduct params={params} />
      </Suspense>
    </main>
  );
}
