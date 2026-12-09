"use client";

import { useId, useState } from "react";

import { clampQuantity, maxOrderable } from "@/lib/domain/quantity";

const SIZES = {
  md: { button: "size-11 text-xl", input: "h-11 w-16 text-lg" },
  /** fills the width on narrow order slips, fixed from 1024px */
  sm: { button: "size-9 text-lg", input: "h-9 min-w-0 flex-1 text-base lg:w-11 lg:flex-none" },
  /** compact with a fixed-width field, for rows (the cart) */
  row: { button: "size-9 text-lg", input: "h-9 w-12 text-base" },
} as const;

/**
 * − / number / + picker. The value always stays between 1 and the most one order may hold
 * (stock, capped at the per-order limit). Typed values are corrected when the field loses focus
 * or Enter is pressed. The server checks the same limits again when an order is placed.
 */
export function QuantityStepper({
  stock,
  value,
  onChange,
  label,
  hideLabel = false,
  size = "md",
  describedBy,
}: {
  stock: number;
  value: number;
  onChange: (quantity: number) => void;
  /** accessible name of the number field, e.g. "Quantity" */
  label: string;
  hideLabel?: boolean;
  size?: keyof typeof SIZES;
  describedBy?: string;
}) {
  const max = maxOrderable(stock);
  // what is in the field while typing; may be briefly empty or out of range
  const [draft, setDraft] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    // the parent changed the value (e.g. a reset): show it
    setLastValue(value);
    setDraft(String(value));
  }
  const inputId = useId();
  const s = SIZES[size];
  // "Quantity of Hand Burr Grinder" -> "Increase quantity of Hand Burr Grinder"
  const named = label.charAt(0).toLowerCase() + label.slice(1);
  const step = `border-grille text-grille hover:bg-grille/10 flex shrink-0 items-center justify-center rounded-md border-2 font-extrabold transition-[background-color,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent ${s.button}`;

  function commit(next: number) {
    const clamped = clampQuantity(next, stock);
    setDraft(String(clamped));
    onChange(clamped);
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        className={hideLabel ? "sr-only" : "text-grille mb-1.5 block text-sm font-bold"}
      >
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className={step}
          onClick={() => commit(value - 1)}
          disabled={value <= 1}
          aria-label={`Decrease ${named}`}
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
          aria-describedby={describedBy}
          className={`bg-paper border-grille/35 hover:border-grille/60 tabular [appearance:textfield] rounded-md border-2 text-center font-extrabold [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${s.input}`}
        />
        <button
          type="button"
          className={step}
          onClick={() => commit(value + 1)}
          disabled={value >= max}
          aria-label={`Increase ${named}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
