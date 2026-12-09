"use client";

import Link from "next/link";

import { BasketIcon } from "@/components/icons";
import { useCart } from "@/lib/cart-store";
import { itemCount } from "@/lib/domain/cart";

/** The signboard's Cart button, with a count of the units in the cart. */
export function CartLink() {
  const items = useCart();
  const count = items ? itemCount(items) : 0;

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className="bg-grille text-paper hover:bg-wall-deep group flex min-h-11 items-center gap-2 rounded-md px-3.5 text-sm font-bold transition-[background-color,translate] duration-150 active:translate-y-px"
    >
      <BasketIcon className="size-5" />
      <span>Cart</span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="bg-sign text-grille tabular -mr-1 min-w-6 rounded-full px-1.5 text-center text-xs leading-6 font-extrabold"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
