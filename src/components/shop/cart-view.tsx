"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { type CartProduct, getCartProducts } from "@/app/(shop)/cart/actions";
import { cartActions, useCart } from "@/lib/cart-store";
import { type CartNotice, itemCount } from "@/lib/domain/cart";
import { cartTotal, formatPrice, lineTotal } from "@/lib/domain/money";
import { maxOrderable } from "@/lib/domain/quantity";

const PRIMARY_BUTTON =
  "bg-grille text-sign hover:bg-wall-deep group inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px";

function noticeText(notice: CartNotice): string {
  switch (notice.kind) {
    case "unavailable":
      return `${notice.name ?? "An item"} is no longer sold, so we took it out of your cart.`;
    case "sold-out":
      return `${notice.name} just sold out, so we took it out of your cart.`;
    case "reduced":
      return `Only ${notice.quantity} of ${notice.name} can be ordered now, so we lowered the quantity.`;
    case "price-changed":
      return `${notice.name} now costs ${formatPrice(notice.toCents)} (was ${formatPrice(notice.fromCents)}).`;
  }
}

/**
 * The cart: one row per product with a quantity picker, line total and Remove, then the order
 * total and the way to checkout. Before showing totals it fetches each product's current price
 * and stock, and fixes (and explains) anything that changed since it was added.
 */
export function CartView() {
  const items = useCart();
  const [products, setProducts] = useState<ReadonlyMap<number, CartProduct>>(new Map());
  const [notices, setNotices] = useState<CartNotice[]>([]);
  const [failed, setFailed] = useState(false);
  // products already fetched, readable inside the effect without re-running it
  const known = useRef(products);

  const idsKey = items ? items.map((item) => item.productId).join(",") : null;

  useEffect(() => {
    if (!idsKey) return;
    const ids = idsKey.split(",").map(Number);
    if (ids.every((id) => known.current.has(id))) return;

    let cancelled = false;
    getCartProducts(ids)
      .then((fresh) => {
        if (cancelled) return;
        const merged = new Map(known.current);
        fresh.forEach((product) => merged.set(product.id, product));
        known.current = merged;
        setProducts(merged);
        setFailed(false);
        const changes = cartActions.reconcile(fresh);
        if (changes.length > 0) setNotices((previous) => [...previous, ...changes]);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [idsKey]);

  if (items === null) return <CartSkeleton />;

  if (items.length === 0) {
    return (
      <>
        <Notices notices={notices} />
        <div className="bg-paper text-ink relative mx-auto mt-6 w-full max-w-xl rounded-sm px-6 py-10 text-center md:px-10">
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2"
          />
          <h2 className="font-sign text-grille text-2xl">Your basket is empty.</h2>
          <p className="text-muted mx-auto mt-3 max-w-[42ch] leading-relaxed">
            Pick something from the shelves and it will wait for you here.
          </p>
          <Link href="/products" className={`${PRIMARY_BUTTON} mt-7`}>
            Browse the shelves
            <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>
      </>
    );
  }

  const ready = items.every((item) => products.has(item.productId));
  const units = itemCount(items);

  return (
    <>
      <Notices notices={notices} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <ul
          aria-label="Items in your cart"
          className="bg-paper text-ink divide-grille/15 divide-y rounded-sm"
        >
          {items.map((item) => {
            const product = products.get(item.productId);
            return product ? (
              <CartRow
                key={item.productId}
                product={product}
                quantity={item.quantity}
                unitPriceCents={item.unitPriceCents}
              />
            ) : (
              <li key={item.productId} aria-hidden="true" className="flex gap-4 p-4">
                <div className="bg-grille/10 size-20 shrink-0 rounded-sm sm:size-24" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="bg-grille/10 h-4 w-2/3 rounded-sm" />
                  <div className="bg-grille/10 h-4 w-1/3 rounded-sm" />
                </div>
              </li>
            );
          })}
        </ul>

        <section
          aria-labelledby="summary-heading"
          className="bg-paper text-ink relative rounded-sm px-5 pt-7 pb-5 lg:sticky lg:top-28"
        >
          <span
            aria-hidden="true"
            className="bg-sign/80 absolute -top-2.5 left-6 h-5 w-16 -rotate-2"
          />
          <h2 id="summary-heading" className="font-sign text-grille text-xl">
            Order summary
          </h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Items</dt>
              <dd className="tabular font-bold">{units}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Delivery</dt>
              <dd className="font-bold">Arranged after you order</dd>
            </div>
            <div className="border-grille/15 flex items-baseline justify-between gap-4 border-t pt-3">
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
          {ready && !failed ? (
            <Link href="/checkout" className={`${PRIMARY_BUTTON} mt-5 w-full`}>
              Proceed to checkout
              <ArrowRightIcon className="size-5 transition-transform duration-300 ease-(--ease-out-expo) motion-safe:group-hover:translate-x-1" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className={`${PRIMARY_BUTTON} mt-5 w-full cursor-not-allowed opacity-50`}
            >
              {failed ? "Checkout unavailable" : "Checking prices…"}
            </button>
          )}
          <p className="text-muted mt-3 text-xs leading-relaxed">
            No account needed. Pay by cash on delivery, e-wallet or bank transfer.
          </p>
        </section>
      </div>
    </>
  );
}

function CartRow({
  product,
  quantity,
  unitPriceCents,
}: {
  product: CartProduct;
  quantity: number;
  unitPriceCents: number;
}) {
  const isDrawing = product.imageUrl.endsWith(".svg");
  const max = maxOrderable(product.stock);
  const total = formatPrice(lineTotal(unitPriceCents, quantity));
  // say why + stopped working, only once the line is at its maximum
  const limitNote =
    quantity >= max
      ? product.stock > max
        ? `Limit ${max} per order`
        : `That's all ${max} we have`
      : null;

  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-4 gap-y-3 p-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto]">
      <Link
        href={`/products/${product.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="border-shelf bg-paper relative block aspect-square overflow-hidden rounded-[2px] border-b-4 p-0.5 shadow-[0_0_0_1px_rgb(22_33_49/0.15)] sm:row-span-2"
      >
        <span className="relative block h-full w-full">
          <Image
            src={product.imageUrl}
            alt=""
            fill
            sizes="96px"
            unoptimized={isDrawing}
            className={isDrawing ? "object-contain p-1" : "object-cover"}
          />
        </span>
      </Link>
      <div className="min-w-0">
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 font-bold underline-offset-2 hover:underline"
        >
          {product.name}
        </Link>
        <p className="tabular text-muted mt-0.5 text-sm">{formatPrice(unitPriceCents)} each</p>
      </div>
      {/* line total: top right from 640px; on phones it ends the controls row below */}
      <p className="tabular text-paint hidden text-right text-lg font-extrabold whitespace-nowrap sm:block">
        <span className="sr-only">Line total: </span>
        {total}
      </p>
      <div className="col-span-2 sm:col-span-2 sm:col-start-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-3">
          <QuantityStepper
            stock={product.stock}
            value={quantity}
            onChange={(next) => cartActions.setQuantity(product.id, next, product.stock)}
            label={`Quantity of ${product.name}`}
            hideLabel
            size="row"
          />
          <button
            type="button"
            onClick={() => cartActions.remove(product.id)}
            aria-label={`Remove ${product.name} from cart`}
            className="text-paint min-h-11 rounded-md px-1.5 text-sm font-bold underline-offset-4 hover:underline"
          >
            Remove
          </button>
          <p
            aria-hidden="true"
            className="tabular text-paint ml-auto text-base font-extrabold whitespace-nowrap sm:hidden"
          >
            {total}
          </p>
        </div>
        {limitNote && <p className="text-muted mt-1.5 text-xs">{limitNote}</p>}
      </div>
    </li>
  );
}

function Notices({ notices }: { notices: CartNotice[] }) {
  return (
    <div role="status">
      {notices.length > 0 && (
        <div className="bg-paper text-ink border-paint mt-6 rounded-sm border-l-4 px-5 py-4">
          <p className="font-bold">Your cart was updated</p>
          <ul className="text-muted mt-1 list-disc space-y-1 pl-5 text-sm">
            {notices.map((notice, i) => (
              <li key={i}>{noticeText(notice)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function CartSkeleton() {
  return (
    <div aria-hidden="true" className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="bg-paper/60 h-64 rounded-sm" />
      <div className="bg-paper/60 h-64 rounded-sm" />
    </div>
  );
}
