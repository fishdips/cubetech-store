"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { BasketIcon } from "@/components/icons";
import { addMessage, isRefusal } from "@/components/shop/add-feedback";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { cartActions } from "@/lib/cart-store";
import type { AddOutcome } from "@/lib/domain/cart";
import { clampQuantity, maxOrderable } from "@/lib/domain/quantity";

/** The product page's quantity picker and add-to-cart button. */
export function AddToCart({
  productId,
  unitPriceCents,
  stock,
}: {
  productId: number;
  unitPriceCents: number;
  stock: number;
}) {
  const max = maxOrderable(stock);
  // the per-order cap is lower than the stock, so say so (otherwise the stock label covers it)
  const limited = stock > max;
  const [quantity, setQuantity] = useState(clampQuantity(1, stock));
  const [result, setResult] = useState<{ outcome: AddOutcome; text: string } | null>(null);
  const hintId = useId();

  if (max === 0) {
    return (
      <button
        type="button"
        disabled
        className="bg-grille/15 text-muted min-h-12 w-full cursor-not-allowed rounded-md px-5 font-extrabold sm:w-auto"
      >
        Out of stock
      </button>
    );
  }

  function add() {
    const { outcome, added } = cartActions.add({ productId, quantity, unitPriceCents, stock });
    setResult({ outcome, text: addMessage({ outcome, added, max }) });
    if (!isRefusal(outcome)) setQuantity(1);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <QuantityStepper
          stock={stock}
          value={quantity}
          onChange={(next) => {
            setQuantity(next);
            setResult(null);
          }}
          label="Quantity"
          describedBy={limited ? hintId : undefined}
        />
        <button
          type="button"
          onClick={add}
          className="bg-grille text-sign hover:bg-wall-deep inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md px-5 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px sm:flex-none"
        >
          <BasketIcon className="size-5" />
          Add to cart
        </button>
      </div>
      {limited && (
        <p id={hintId} className="text-muted mt-2 text-sm">
          Limit {max} per order.
        </p>
      )}
      <p
        role="status"
        className={`mt-2 min-h-5 text-sm font-bold ${
          result && isRefusal(result.outcome) ? "text-paint" : "text-wall"
        }`}
      >
        {result && (
          <>
            {result.text}{" "}
            <Link href="/cart" className="text-grille underline underline-offset-2">
              View cart
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
