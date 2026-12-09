import Link from "next/link";

import { BasketIcon } from "@/components/icons";

/**
 * The store's hand-painted signboard: the site header. Marigold board, brick-red lettering,
 * a painted inner border, and the two actions every visitor needs: the shelves and the cart.
 * It stays pinned while the page scrolls and condenses to a slimmer sign as you go down.
 */
export function Signboard() {
  return (
    <header className="bg-grille sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="bg-sign painted text-grille sign-condense relative mx-auto max-w-6xl rounded-t-md px-4 py-3 sm:px-7 sm:py-4">
        {/* painted inner border */}
        <div
          aria-hidden="true"
          className="border-paint/80 pointer-events-none absolute inset-1.5 rounded-sm border-2 sm:inset-2"
        />
        <div className="relative flex items-center justify-between gap-3">
          <Link href="/" className="flex flex-col leading-none" aria-label="Kapé Kanto, home">
            <span className="font-sign text-paint sign-word-condense text-[1.65rem] tracking-tight sm:text-[2.4rem]">
              Kapé Kanto
            </span>
            <span className="sign-tagline-hide mt-1 overflow-hidden text-[0.7rem] font-bold tracking-[0.14em] uppercase sm:text-xs">
              Sari-sari coffee store
            </span>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/products"
              className="decoration-paint hidden min-h-11 items-center rounded-md px-3 text-sm font-bold decoration-2 underline-offset-[6px] hover:underline sm:flex"
            >
              Shop all
            </Link>
            <Link
              href="/cart"
              className="bg-grille text-paper hover:bg-wall-deep group flex min-h-11 items-center gap-2 rounded-md px-3.5 text-sm font-bold transition-[background-color,translate] duration-150 active:translate-y-px"
            >
              <BasketIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) group-hover:-rotate-6" />
              <span>Cart</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
