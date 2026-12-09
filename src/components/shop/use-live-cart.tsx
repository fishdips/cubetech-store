"use client";

import { useEffect, useRef, useState } from "react";

import { type CartProduct, getCartProducts } from "@/app/(shop)/cart/actions";
import { cartActions, useCart } from "@/lib/cart-store";
import type { CartItem, CartNotice } from "@/lib/domain/cart";
import { formatPrice } from "@/lib/domain/money";

/**
 * The cart, checked against the store's current products. Fetches today's names, prices and
 * stock for every product in the cart, fixes the cart where they changed, and keeps a notice
 * for each change. `ready` is true once every line's product is known.
 */
export function useLiveCart(): {
  /** null until the browser has loaded the cart */
  items: CartItem[] | null;
  products: ReadonlyMap<number, CartProduct>;
  notices: CartNotice[];
  ready: boolean;
  failed: boolean;
} {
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

  const ready = items !== null && items.every((item) => products.has(item.productId));
  return { items, products, notices, ready, failed };
}

export function noticeText(notice: CartNotice): string {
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

/** "Your cart was updated" box listing every change; also announced to screen readers. */
export function CartNotices({ notices }: { notices: CartNotice[] }) {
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
