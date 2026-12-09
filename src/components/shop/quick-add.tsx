"use client";

import { useEffect, useState } from "react";

import { BasketIcon } from "@/components/icons";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { clampQuantity, maxOrderable } from "@/lib/domain/quantity";

/**
 * The order slip under a shelf card's price tag: pick a quantity and add to the cart without
 * opening the product page. It sits outside the card's link (a button can't live inside a link).
 */
export function QuickAdd({ productName, stock }: { productName: string; stock: number }) {
  const [quantity, setQuantity] = useState(clampQuantity(1, stock));
  const [message, setMessage] = useState("");

  // the note fades after a few seconds so the slip returns to its usual size
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  if (maxOrderable(stock) === 0) {
    return (
      <button
        type="button"
        disabled
        className="bg-grille/10 text-muted min-h-20 w-full cursor-not-allowed rounded-md text-sm font-extrabold lg:min-h-9"
      >
        Out of stock
      </button>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <QuantityStepper
          stock={stock}
          value={quantity}
          onChange={setQuantity}
          label={`Quantity of ${productName}`}
          hideLabel
          size="sm"
        />
        <button
          type="button"
          onClick={() => setMessage("Cart opens in the next update.")}
          aria-label={`Add ${productName} to cart`}
          className="bg-grille text-sign hover:bg-wall-deep inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px"
        >
          <BasketIcon className="size-4" />
          Add
        </button>
      </div>
      <p role="status" className="text-wall mt-1.5 text-xs font-bold empty:hidden">
        {message}
      </p>
    </div>
  );
}
