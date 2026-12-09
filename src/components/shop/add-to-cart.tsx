"use client";

import { useId, useState } from "react";

import { BasketIcon } from "@/components/icons";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { clampQuantity, maxOrderable } from "@/lib/domain/quantity";

/** The product page's quantity picker and add-to-cart button. */
export function AddToCart({ productName, stock }: { productName: string; stock: number }) {
  const max = maxOrderable(stock);
  // the per-order cap is lower than the stock, so say so (otherwise the stock label covers it)
  const limited = stock > max;
  const [quantity, setQuantity] = useState(clampQuantity(1, stock));
  const [message, setMessage] = useState("");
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

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <QuantityStepper
          stock={stock}
          value={quantity}
          onChange={(next) => {
            setQuantity(next);
            setMessage("");
          }}
          label="Quantity"
          describedBy={limited ? hintId : undefined}
        />
        <button
          type="button"
          onClick={() =>
            setMessage(
              `The cart opens in the next update. You picked ${quantity} × ${productName}.`,
            )
          }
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
      <p role="status" className="text-wall mt-2 min-h-5 text-sm font-bold">
        {message}
      </p>
    </div>
  );
}
