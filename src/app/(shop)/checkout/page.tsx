import type { Metadata } from "next";

import { CheckoutView } from "@/components/shop/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

/** Checkout reads the cart from the browser, so the page is a frame around CheckoutView. */
export default function CheckoutPage() {
  return (
    <div className="bg-wall painted flex-1 px-3 py-10 md:px-4 md:py-14">
      <div className="mx-auto max-w-6xl">
        <h1 className="font-sign text-sign text-3xl md:text-4xl">Checkout</h1>
        <CheckoutView />
      </div>
    </div>
  );
}
