import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";
import { ProductCard } from "@/components/shop/product-card";
import { Shutter } from "@/components/shop/shutter";
import type { ProductCardData } from "@/lib/catalog";

/**
 * The home page's first screen: the store window. Featured goods stand on a shelf behind the
 * iron grille, a cardboard sign is taped to the glass, and the window ledge carries the
 * headline and the way in. A roll-up shutter lifts once when the page opens.
 */
export function StoreWindow({ featured }: { featured: ProductCardData[] }) {
  return (
    <section aria-labelledby="window-heading" className="bg-wall px-2 pb-10 sm:px-4 sm:pb-14">
      <div className="mx-auto max-w-6xl">
        {/* window frame */}
        <div className="border-shelf bg-grille relative flex flex-col overflow-hidden rounded-md border-[6px] sm:border-[10px]">
          {/* iron grille across the top of the opening */}
          <div aria-hidden="true" className="grille-bars h-6 sm:h-9" />

          {/* window ledge: first in reading order, painted last (order-last) */}
          <div className="bg-shelf text-grille order-last px-5 py-6 sm:flex sm:items-end sm:justify-between sm:gap-8 sm:px-8 sm:py-7">
            <div>
              <h1
                id="window-heading"
                className="font-sign text-[1.7rem] leading-[1.05] sm:text-[2.6rem]"
              >
                Your corner coffee store, now online.
              </h1>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed sm:text-base">
                Beans from Benguet to Mt. Apo, the gear to brew them, and a mug for your morning
                kape. Check out as a guest and pay on delivery.
              </p>
            </div>
            <Link
              href="/products"
              className="bg-grille text-sign hover:bg-wall-deep mt-5 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-md px-5 font-extrabold transition-colors sm:mt-0"
            >
              Browse the shelves
              <ArrowRightIcon className="size-5" />
            </Link>
          </div>

          {/* cardboard sign taped to the glass: a true fact about the store, not an invented promo */}
          <div className="absolute top-4 left-3 z-10 max-w-[62%] sm:top-7 sm:left-8 sm:max-w-sm">
            <Link
              href="/products"
              className="bg-kraft text-grille relative inline-flex -rotate-2 flex-col rounded-sm px-3.5 py-2 transition-transform duration-300 ease-(--ease-out-expo) hover:rotate-0 sm:px-5 sm:py-3"
            >
              <span
                aria-hidden="true"
                className="bg-sign/80 absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-3"
              />
              <span className="font-sign decoration-paint text-base leading-none underline decoration-[3px] underline-offset-4 sm:text-xl">
                Bayad pagdating!
              </span>
              <span className="mt-1.5 flex items-center gap-1 text-xs leading-snug font-bold sm:text-sm">
                Cash on delivery, no account needed
                <ArrowRightIcon className="size-4 shrink-0" />
              </span>
            </Link>
          </div>

          {/* the shelf of featured goods: one row, scrolls sideways on phones */}
          <h2 className="sr-only">Featured products</h2>
          <ul className="grid snap-x auto-cols-[44%] grid-flow-col gap-x-0 overflow-x-auto px-3 pt-2 pb-5 sm:grid-flow-row sm:grid-cols-4 sm:px-6 sm:pt-4 sm:pb-6">
            {featured.map((product, i) => (
              <li key={product.id} className="snap-start">
                <ProductCard product={product} priority={i < 2} compact />
              </li>
            ))}
          </ul>

          {/* roll-up shutter: lifts once per visit (hidden for reduced motion) */}
          <Shutter />
        </div>
      </div>
    </section>
  );
}

export function StoreWindowFallback() {
  return (
    <section aria-hidden="true" className="bg-wall px-2 pb-10 sm:px-4 sm:pb-14">
      <div className="border-shelf bg-grille mx-auto h-[34rem] max-w-6xl rounded-md border-[6px] sm:h-[36rem] sm:border-[10px]" />
    </section>
  );
}
