import type { Metadata } from "next";
import { Suspense } from "react";

import { EmptyListing } from "@/components/shop/empty-listing";
import { FilterBar } from "@/components/shop/filter-bar";
import { EmptyShelfSlots, ProductCard, ShelfStage } from "@/components/shop/product-card";
import { getCategories, getProductListing } from "@/lib/catalog";
import { parseListingParams } from "@/lib/domain/listing";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Browse every coffee, brewing tool and mug in the store, by category or price.",
};

async function Listing({ searchParams }: { searchParams: PageProps<"/products">["searchParams"] }) {
  const parsed = parseListingParams(await searchParams);
  const categories = await getCategories();

  // A well-formed slug that isn't a real category is treated as "all categories".
  const category = categories.find((c) => c.slug === parsed.category) ?? null;
  const filters = { ...parsed, category: category?.slug ?? null };
  const products = await getProductListing(filters);

  const countText = `${products.length} ${products.length === 1 ? "product" : "products"}`;

  return (
    <>
      <h1 className="font-sign text-sign text-3xl md:text-4xl">
        {category ? category.name : "All products"}
      </h1>
      <p role="status" className="text-wall-tint tabular mt-2">
        {filters.q ? (
          <>
            {countText} matching &ldquo;{filters.q}&rdquo;
          </>
        ) : (
          countText
        )}
      </p>

      <div className="mt-8">
        <FilterBar filters={filters} categories={categories} />
      </div>

      {products.length === 0 ? (
        <div className="mt-12">
          <EmptyListing filters={filters} categoryName={category?.name ?? null} />
        </div>
      ) : (
        <ul
          aria-label="Products"
          className="bg-grille mt-8 grid grid-cols-2 gap-y-5 rounded-md px-2 pt-2 pb-5 md:grid-cols-4 md:px-5 md:pt-3"
        >
          {products.map((product, i) => (
            <li key={product.id}>
              <ProductCard product={product} priority={i < 4} />
            </li>
          ))}
          <EmptyShelfSlots count={products.length} />
        </ul>
      )}
    </>
  );
}

/** Shown while the products load: heading space, a blank order slip and an empty shelf. */
function ListingFallback() {
  return (
    <div aria-hidden="true">
      <div className="bg-wall-tint/25 h-9 w-56 rounded-sm md:h-10" />
      <div className="bg-wall-tint/20 mt-3 h-5 w-28 rounded-sm" />
      <div className="bg-paper/60 mt-8 h-40 rounded-sm md:h-24" />
      <ul className="bg-grille mt-8 grid grid-cols-2 gap-y-5 rounded-md px-2 pt-2 pb-5 md:grid-cols-4 md:px-5 md:pt-3">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className={i < 2 ? undefined : "max-md:hidden"}>
            <ShelfStage />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <div className="bg-wall painted flex-1 px-2 py-10 md:px-4 md:py-14">
      <div className="mx-auto max-w-6xl px-1 md:px-0">
        <Suspense fallback={<ListingFallback />}>
          <Listing searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
