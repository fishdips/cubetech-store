"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { CartNotices, useLiveCart } from "@/components/shop/use-live-cart";
import { cartActions } from "@/lib/cart-store";
import { itemCount } from "@/lib/domain/cart";
import { cartTotal, formatPrice, lineTotal } from "@/lib/domain/money";

/**
 * Checkout: the details form beside an order summary. Uses the same live check as the cart, so
 * the summary shows today's prices. With nothing in the cart there is nothing to check out.
 */
export function CheckoutView() {
  const { items, products, notices, ready, failed } = useLiveCart();
  const router = useRouter();
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const onPlaced = useCallback(
    (order: PlacedOrder) => {
      setPlaced(order);
      // Only a placed order empties the cart; any other outcome leaves it as it was.
      cartActions.clear();
      // replace, not push: Back from the confirmation goes to the cart, not to an emptied checkout.
      router.replace(orderHref(order));
    },
    [router],
  );

  if (placed) return <OpeningReceipt order={placed} />;

  if (items === null) {
    return (
      <div aria-hidden="true" className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="bg-paper/60 h-[32rem] rounded-sm" />
        <div className="bg-paper/60 h-64 rounded-sm" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <CartNotices notices={notices} />
        <div className="bg-paper text-ink relative mx-auto mt-6 w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10">
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2"
          />
          <h2 className="font-sign text-grille text-2xl">Nothing to check out yet.</h2>
          <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
            Your cart is empty. Add something from the shelves first.
          </p>
          <Link
            href="/products"
            className="bg-grille text-sign hover:bg-wall-deep group mt-7 inline-flex min-h-12 items-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
          >
            Browse the shelves
            <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <CartNotices notices={notices} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <CheckoutForm items={items} disabled={!ready || failed} onPlaced={onPlaced} />

        <section
          aria-labelledby="checkout-summary-heading"
          className="bg-paper text-ink relative rounded-sm px-5 pt-7 pb-5 max-lg:order-first lg:sticky lg:top-28"
        >
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-6 h-5 w-16 rotate-2"
          />
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="checkout-summary-heading" className="font-sign text-grille text-xl">
              Your order
            </h2>
            <Link
              href="/cart"
              className="text-grille text-sm font-bold underline underline-offset-2"
            >
              Edit cart
            </Link>
          </div>
          <ul className="divide-grille/10 mt-4 divide-y text-sm">
            {items.map((item) => {
              const product = products.get(item.productId);
              return (
                <li key={item.productId} className="flex justify-between gap-3 py-2">
                  <span className="min-w-0">
                    {product ? (
                      <span className="font-bold">{product.name}</span>
                    ) : (
                      <span className="bg-grille/10 inline-block h-4 w-32 rounded-sm" />
                    )}
                    <span className="text-muted tabular block">
                      {item.quantity} × {formatPrice(item.unitPriceCents)}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-bold">
                    {formatPrice(lineTotal(item.unitPriceCents, item.quantity))}
                  </span>
                </li>
              );
            })}
          </ul>
          <dl className="border-grille/15 mt-2 space-y-2 border-t pt-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Items</dt>
              <dd className="tabular font-bold">{itemCount(items)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Subtotal</dt>
              <dd className="tabular font-bold">{ready ? formatPrice(cartTotal(items)) : "…"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-bold">Arranged after you order</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 pt-1">
              <dt className="font-bold">Total</dt>
              <dd className="tabular text-paint text-2xl font-extrabold" aria-live="polite">
                {ready ? formatPrice(cartTotal(items)) : "…"}
              </dd>
            </div>
          </dl>
          {failed && (
            <p role="alert" className="text-paint mt-4 text-sm font-bold">
              We couldn&apos;t check today&apos;s prices. Refresh the page to try again.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

type PlacedOrder = { orderNumber: string; publicToken: string };

const orderHref = (order: PlacedOrder) => `/orders/${order.publicToken}`;

/**
 * Shown for the moment between saving the order and the confirmation page loading. It also
 * carries the order number and a plain link, in case the page takes a while to open.
 */
function OpeningReceipt({ order }: { order: PlacedOrder }) {
  return (
    <div
      role="status"
      className="bg-paper text-ink relative mx-auto mt-6 w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10"
    >
      <span
        aria-hidden="true"
        className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2"
      />
      <p className="text-wall text-sm font-extrabold tracking-wide uppercase">Order placed</p>
      <h2 className="font-sign text-grille mt-2 text-2xl">Salamat, suki!</h2>
      <p className="mx-auto mt-3 max-w-[42ch] leading-relaxed">
        Your order number is{" "}
        <strong className="tabular text-paint font-extrabold">{order.orderNumber}</strong>. Opening
        your receipt…
      </p>
      <Link
        href={orderHref(order)}
        replace
        className="bg-grille text-sign hover:bg-wall-deep mt-7 inline-flex min-h-12 items-center rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
      >
        See your order
      </Link>
    </div>
  );
}
