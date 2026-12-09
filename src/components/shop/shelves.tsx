import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { EmptyShelfSlots, ProductCard } from "@/components/shop/product-card";
import type { getShelves } from "@/lib/catalog";

type Shelf = Awaited<ReturnType<typeof getShelves>>[number];

/** Inside the store: one wooden shelf per category, each with its painted sign. */
export function Shelves({ shelves }: { shelves: Shelf[] }) {
  return (
    <section
      aria-labelledby="shelves-heading"
      className="bg-wall painted px-2 pt-4 pb-16 md:px-4 md:pb-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="px-3 md:px-0">
          <h2 id="shelves-heading" className="font-sign text-sign text-2xl md:text-3xl">
            Inside the store
          </h2>
          <p className="text-wall-tint mt-2 max-w-xl">
            Everything on our shelves, sorted the way you&apos;d find it in the store.
          </p>
        </div>

        <div className="mt-8 space-y-10 md:mt-10 md:space-y-12">
          {shelves
            .filter((shelf) => shelf.products.length > 0)
            .map((shelf) => (
              <div key={shelf.id}>
                <div className="flex items-end justify-between gap-4">
                  <h3 className="bg-grille text-sign font-sign rounded-t-md px-4 pt-2 pb-1.5 text-base md:text-lg">
                    {shelf.name}
                  </h3>
                  <Link
                    href={`/products?category=${shelf.slug}`}
                    className="text-paper group flex min-h-11 items-center gap-1.5 pr-1 text-sm font-bold underline-offset-4 hover:underline"
                  >
                    See all {shelf._count.products}
                    <span className="sr-only"> in {shelf.name}</span>
                    <ArrowRightIcon className="size-4 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
                  </Link>
                </div>
                <ul className="bg-grille grid grid-cols-2 gap-y-5 rounded-tr-md rounded-b-md px-2 pt-2 pb-5 md:grid-cols-4 md:px-5 md:pt-3">
                  {shelf.products.map((product) => (
                    <li key={product.id}>
                      <ProductCard product={product} />
                    </li>
                  ))}
                  <EmptyShelfSlots count={shelf.products.length} />
                </ul>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
