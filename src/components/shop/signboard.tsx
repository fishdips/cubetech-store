import Link from "next/link";

import { BasketIcon } from "@/components/icons";

/**
 * The store's hand-painted signboard: the site header. Yellow board, red lettering,
 * a painted inner border, and the two actions every visitor needs: the shelves and the cart.
 */
export function Signboard() {
  return (
    <header className="bg-grille px-2 pt-2 sm:px-4 sm:pt-3">
      <div className="bg-sign text-grille relative mx-auto max-w-6xl rounded-t-md px-4 py-3 sm:px-7 sm:py-4">
        {/* painted inner border */}
        <div
          aria-hidden="true"
          className="border-paint pointer-events-none absolute inset-1.5 rounded-sm border-2 sm:inset-2"
        />
        <div className="relative flex items-center justify-between gap-3">
          <Link href="/" className="group flex flex-col leading-none" aria-label="Kapé Kanto, home">
            <span className="font-sign text-paint text-[1.65rem] tracking-tight sm:text-[2.4rem]">
              Kapé Kanto
            </span>
            <span className="mt-1 text-[0.7rem] font-bold tracking-[0.14em] uppercase sm:text-xs">
              Sari-sari coffee store
            </span>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/products"
              className="hover:bg-grille/10 hidden min-h-11 items-center rounded-md px-3 text-sm font-bold sm:flex"
            >
              Shop all
            </Link>
            <Link
              href="/cart"
              className="bg-grille text-paper hover:bg-wall-deep flex min-h-11 items-center gap-2 rounded-md px-3.5 text-sm font-bold transition-colors"
            >
              <BasketIcon className="size-5" />
              <span>Cart</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
