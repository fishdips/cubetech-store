import type { Metadata } from "next";

import { CartView } from "@/components/shop/cart-view";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false },
};

/** The cart itself lives in the browser (CartView); this page is its frame on the wall. */
export default function CartPage() {
  return (
    <div className="bg-wall painted flex-1 px-3 py-10 md:px-4 md:py-14">
      <div className="mx-auto max-w-6xl">
        <h1 className="font-sign text-sign text-3xl md:text-4xl">Your cart</h1>
        <CartView />
      </div>
    </div>
  );
}
