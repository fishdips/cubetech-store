// What the shopper is told after pressing Add, for each outcome of cartActions.add.
import type { AddOutcome } from "@/lib/domain/cart";
import { LIMITS } from "@/lib/domain/validation";

type Feedback = { outcome: AddOutcome; added: number; max: number };

/** Full sentences, for the product page. */
export function addMessage({ outcome, added, max }: Feedback): string {
  switch (outcome) {
    case "added":
      return `Added ${added} to your cart.`;
    case "limited":
      return `Added ${added}. That's the most you can order (${max}).`;
    case "at-limit":
      return `You already have the most you can order (${max}) in your cart.`;
    case "cart-full":
      return `Your cart already has ${LIMITS.maxLinesPerOrder} different items. Remove one to add this.`;
    case "sold-out":
      return "Sorry, this just sold out.";
  }
}

/** Short versions, for the order slip on a shelf card. */
export function addMessageShort({ outcome, added, max }: Feedback): string {
  switch (outcome) {
    case "added":
      return `Added ${added} to cart`;
    case "limited":
      return `Added ${added} (limit ${max})`;
    case "at-limit":
      return `Limit reached (${max})`;
    case "cart-full":
      return `Cart full (${LIMITS.maxLinesPerOrder} items)`;
    case "sold-out":
      return "Just sold out";
  }
}

/** True when nothing was added, so the message should read as a warning. */
export function isRefusal(outcome: AddOutcome): boolean {
  return outcome !== "added" && outcome !== "limited";
}
