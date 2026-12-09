"use client";

import { useId, useState } from "react";

import { BasketIcon } from "@/components/icons";
import { clampQuantity, maxOrderable } from "@/lib/domain/quantity";

const STEP_BUTTON =
  "border-grille text-grille hover:bg-grille/10 flex size-11 items-center justify-center rounded-md border-2 text-xl font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";

/**
 * Quantity picker and add-to-cart button. The quantity always stays between 1 and the most
 * one order may hold (stock, capped at the per-order limit); typed values are corrected when
 * the field loses focus. The server checks the same limits again when the order is placed.
 */
export function AddToCart({ productName, stock }: { productName: string; stock: number }) {
  const max = maxOrderable(stock);
  // the per-order cap is lower than the stock, so say so (otherwise the stock label covers it)
  const limited = stock > max;
  const [quantity, setQuantity] = useState(clampQuantity(1, stock));
  // what is in the field while typing; may be briefly empty or out of range
  const [draft, setDraft] = useState(String(quantity));
  const [message, setMessage] = useState("");
  const inputId = useId();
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

  function commit(value: number) {
    const next = clampQuantity(value, stock);
    setQuantity(next);
    setDraft(String(next));
    setMessage("");
  }

  return (
    <div>
      <label htmlFor={inputId} className="text-grille block text-sm font-bold">
        Quantity
      </label>
      <div className="mt-1.5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={STEP_BUTTON}
            onClick={() => commit(quantity - 1)}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            step={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => commit(Number(draft))}
            onKeyDown={(event) => {
              if (event.key === "Enter") commit(Number(draft));
            }}
            aria-describedby={limited ? hintId : undefined}
            className="bg-paper border-grille/35 hover:border-grille/60 tabular h-11 w-16 [appearance:textfield] rounded-md border-2 text-center text-lg font-extrabold [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            className={STEP_BUTTON}
            onClick={() => commit(quantity + 1)}
            disabled={quantity >= max}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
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
