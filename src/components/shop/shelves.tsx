import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { ProductCard } from "@/components/shop/product-card";
import type { getShelves } from "@/lib/catalog";

type Shelf = Awaited<ReturnType<typeof getShelves>>[number];

/** Inside the store: one wooden shelf per category, each with its painted sign. */
export function Shelves({ shelves }: { shelves: Shelf[] }) {
  return (
    <section aria-labelledby="shelves-heading" className="px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id="shelves-heading" className="font-sign text-grille text-2xl sm:text-3xl">
          Inside the store
        </h2>
        <p className="text-muted mt-2 max-w-xl">
          Everything on our shelves, sorted the way you&apos;d find it in the store.
        </p>

        <div className="mt-10 space-y-14 sm:mt-12 sm:space-y-16">
          {shelves
            .filter((shelf) => shelf.products.length > 0)
            .map((shelf) => (
              <div key={shelf.id}>
                <div className="flex items-end justify-between gap-4">
                  <h3 className="bg-grille text-sign font-sign rounded-t-md px-4 pt-2 pb-1.5 text-base sm:text-lg">
                    {shelf.name}
                  </h3>
                  <Link
                    href={`/products?category=${shelf.slug}`}
                    className="text-wall hover:text-wall-deep flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline"
                  >
                    See all {shelf._count.products}
                    <span className="sr-only"> in {shelf.name}</span>
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </div>
                <ul className="bg-grille grid snap-x auto-cols-[44%] grid-flow-col overflow-x-auto rounded-tr-md rounded-b-md px-3 pt-4 pb-5 sm:grid-flow-row sm:grid-cols-4 sm:px-5">
                  {shelf.products.map((product) => (
                    <li key={product.id} className="snap-start">
                      <ProductCard product={product} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
