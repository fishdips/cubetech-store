import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { ProductStatusBadge } from "@/components/admin/product-status-badge";
import { RemoveProduct } from "@/components/admin/remove-product";
import { FIELD, LABEL, OK_NOTE, PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/admin/styles";
import { AutoSubmitSelect } from "@/components/shop/auto-submit-select";
import { listAdminProducts, listCategoryOptions } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/auth";
import {
  type AdminProductFilters,
  parseAdminProductParams,
  PRODUCT_NOTICES,
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUSES,
  productStatus,
} from "@/lib/domain/admin-products";
import { MAX_SEARCH_LENGTH } from "@/lib/domain/listing";
import { formatPrice } from "@/lib/domain/money";
import { readNotice } from "@/lib/domain/notices";

export const metadata: Metadata = { title: "Products" };

type Products = Awaited<ReturnType<typeof listAdminProducts>>;
type Props = PageProps<"/admin/products">;

/** Search and filters live in the URL, like the store listing. */
function Filters({
  filters,
  categories,
}: {
  filters: AdminProductFilters;
  categories: { slug: string; name: string }[];
}) {
  return (
    <Form
      action="/admin/products"
      role="search"
      aria-label="Filter products"
      key={`${filters.q}|${filters.category}|${filters.status}`}
      className="bg-paper mt-6 grid grid-cols-2 gap-4 rounded-md px-4 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-end md:px-5"
    >
      <div className="max-md:col-span-2">
        <label htmlFor="q" className={LABEL}>
          Search by name
        </label>
        <div className="flex gap-2">
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={MAX_SEARCH_LENGTH}
            autoComplete="off"
            className={`${FIELD} min-w-0`}
          />
          <button type="submit" className={SECONDARY_BUTTON}>
            Search
          </button>
        </div>
      </div>
      <div>
        <label htmlFor="category" className={LABEL}>
          Category
        </label>
        <AutoSubmitSelect
          id="category"
          name="category"
          defaultValue={filters.category ?? ""}
          className={FIELD}
        >
          <option value="">All</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </AutoSubmitSelect>
      </div>
      <div>
        <label htmlFor="status" className={LABEL}>
          Status
        </label>
        <AutoSubmitSelect
          id="status"
          name="status"
          defaultValue={filters.status ?? ""}
          className={FIELD}
        >
          <option value="">All</option>
          {PRODUCT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PRODUCT_STATUS_LABELS[status]}
            </option>
          ))}
        </AutoSubmitSelect>
      </div>
    </Form>
  );
}

/** One list for every screen: stacked rows on phones, columns from 768px. */
function ProductRows({ products }: { products: Products }) {
  return (
    <ul className="bg-paper divide-grille/10 mt-4 divide-y rounded-md">
      {products.map((product) => {
        const isDrawing = product.imageUrl.endsWith(".svg");
        return (
          <li
            key={product.id}
            className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[4rem_minmax(0,1fr)_8rem_5rem_7rem_9.5rem] md:px-5"
          >
            <div className="bg-concrete relative aspect-[5/4] overflow-hidden rounded-sm max-md:self-start">
              <Image
                src={product.imageUrl}
                alt=""
                fill
                sizes="64px"
                unoptimized={isDrawing}
                className={isDrawing ? "object-contain p-1" : "object-cover"}
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold break-words">{product.name}</h2>
              <p className="text-muted text-sm">
                {product.category.name}
                {product.isFeatured && " · Featured"}
              </p>
            </div>
            <p className="tabular font-bold max-md:col-start-2 md:text-right">
              {formatPrice(product.priceCents)}
            </p>
            <p className="tabular text-sm max-md:col-start-2 md:text-right">
              {product.stock}
              <span className="text-muted"> in stock</span>
            </p>
            <p className="max-md:col-start-2">
              <ProductStatusBadge status={productStatus(product)} />
            </p>
            <div className="flex max-md:col-start-2 max-md:-ml-3 md:justify-end">
              <Link
                href={`/admin/products/${product.id}`}
                className="text-grille hover:bg-grille/8 inline-flex min-h-11 items-center rounded-md px-3 text-sm font-bold underline underline-offset-2"
              >
                Edit<span className="sr-only"> {product.name}</span>
              </Link>
              <RemoveProduct id={product.id} name={product.name} isActive={product.isActive} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function ProductList({ searchParams }: { searchParams: Props["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parseAdminProductParams(params);
  const notice = readNotice(PRODUCT_NOTICES, params);
  const [products, categories] = await Promise.all([
    listAdminProducts(filters),
    listCategoryOptions(),
  ]);
  const filtered = filters.q !== "" || filters.category !== null || filters.status !== null;

  return (
    <>
      {notice && (
        <p role="status" className={`${OK_NOTE} mt-5`}>
          {notice}
        </p>
      )}
      <Filters filters={filters} categories={categories} />
      <div className="mt-5 flex flex-wrap items-center gap-x-4 text-sm">
        <p className="text-muted" aria-live="polite">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
        {filtered && (
          <Link href="/admin/products" className="font-bold underline underline-offset-2">
            Clear filters
          </Link>
        )}
      </div>
      {products.length > 0 ? (
        <ProductRows products={products} />
      ) : (
        <div className="bg-paper mt-4 rounded-md px-6 py-12 text-center">
          <h2 className="text-lg font-extrabold">
            {filtered ? "No products match" : "No products yet"}
          </h2>
          <p className="text-muted mt-2">
            {filtered
              ? "Try another search, or clear the filters."
              : "Add the first one to open the store."}
          </p>
        </div>
      )}
    </>
  );
}

export default function AdminProductsPage({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Products</h1>
        <Link href="/admin/products/new" className={PRIMARY_BUTTON}>
          Add product
        </Link>
      </div>
      <Suspense fallback={<div aria-hidden="true" className="bg-paper/60 mt-6 h-96 rounded-md" />}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
