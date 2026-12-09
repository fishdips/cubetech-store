import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { EmptyShelfSlots, ProductCard } from "@/components/shop/product-card";
import { Shutter } from "@/components/shop/shutter";
import type { ProductCardData } from "@/lib/catalog";

/**
 * The home page's first screen: the store window. Featured goods stand on a shelf behind the
 * iron grille, a cardboard sign is taped to the glass, and the window ledge carries the
 * headline and the way in. A roll-up shutter lifts once when the page opens.
 */
export function StoreWindow({ featured }: { featured: ProductCardData[] }) {
  return (
    <section
      aria-labelledby="window-heading"
      className="bg-wall painted px-2 pb-10 md:px-4 md:pb-14"
    >
      <div className="mx-auto max-w-6xl">
        {/* window frame */}
        <div className="border-shelf bg-grille relative flex flex-col overflow-hidden rounded-md border-[6px] md:border-[10px]">
          {/* iron grille across the top of the opening */}
          <div aria-hidden="true" className="grille-bars h-6 md:h-9" />

          {/* window ledge: first in reading order; above the goods on phones, below them from md up */}
          <div className="bg-shelf painted text-grille px-5 pt-5 pb-9 md:order-last md:flex md:items-end md:justify-between md:gap-8 md:px-8 md:py-7">
            <div>
              <h1
                id="window-heading"
                className="font-sign text-[1.6rem] leading-[1.05] md:text-[2.6rem]"
              >
                Your corner coffee store, now online.
              </h1>
              <p className="mt-2.5 max-w-xl text-[0.95rem] leading-relaxed md:mt-3 md:text-base">
                Beans from Benguet to Mt. Apo, the gear to brew them, and a mug for your morning
                kape. Check out as a guest and pay on delivery.
              </p>
            </div>
            <Link
              href="/products"
              className="bg-grille text-sign hover:bg-wall-deep group mt-4 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px md:mt-0"
            >
              Browse the shelves
              <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
            </Link>
          </div>

          {/* the shelf of featured goods, with a cardboard sign taped across its top edge */}
          <div className="relative pt-10 md:pt-8">
            <div className="absolute -top-5 right-3 z-10 max-w-[78%] md:-top-9 md:right-8 md:max-w-sm">
              {/* a true fact about the store, not an invented promo */}
              <Link
                href="/products"
                className="bg-kraft painted text-grille group relative inline-flex rotate-2 flex-col rounded-sm px-3.5 py-2 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:hover:rotate-0 md:px-5 md:py-3"
              >
                <span
                  aria-hidden="true"
                  className="bg-sign/80 absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-3"
                />
                <span className="font-sign decoration-paint text-base leading-none underline decoration-[3px] underline-offset-4 md:text-xl">
                  Bayad pagdating!
                </span>
                <span className="mt-1.5 flex items-center gap-1 text-xs leading-snug font-bold md:text-sm">
                  Cash on delivery, no account needed
                  <ArrowRightIcon className="size-4 shrink-0 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
                </span>
              </Link>
            </div>

            <h2 className="sr-only">Featured products</h2>
            <ul className="grid grid-cols-2 gap-y-5 px-2 pb-5 md:grid-cols-4 md:px-5 md:pb-6">
              {featured.map((product, i) => (
                <li key={product.id}>
                  <ProductCard product={product} priority={i < 2} compact />
                </li>
              ))}
              <EmptyShelfSlots count={featured.length} compact />
            </ul>
          </div>

          {/* roll-up shutter: lifts once per visit (hidden for reduced motion) */}
          <Shutter />
        </div>
      </div>
    </section>
  );
}

export function StoreWindowFallback() {
  return (
    <section aria-hidden="true" className="bg-wall painted px-2 pb-10 md:px-4 md:pb-14">
      <div className="border-shelf bg-grille mx-auto h-[40rem] max-w-6xl rounded-md border-[6px] md:h-[34rem] md:border-[10px]" />
    </section>
  );
}
