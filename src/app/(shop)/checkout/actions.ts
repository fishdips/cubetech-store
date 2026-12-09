"use server";

// Receives the checkout form. The browser already checked each field, but a request can be sent
// without the browser, so everything is validated again here with the same rules.
// Batch 3.1 turns a valid submission into an order: rate limit, re-check prices and stock, and
// save the order and its items in one transaction.
import { CHECKOUT_FIELDS, parseCheckoutSubmission } from "@/lib/domain/checkout-form";

export type CheckoutState =
  | { status: "idle" }
  | { status: "invalid"; errors: Record<string, string> }
  /** everything is valid, but orders can't be placed yet */
  | { status: "not-open" };

const FORM_KEYS = [...CHECKOUT_FIELDS, "website", "items"] as const;

export async function submitCheckout(
  _previous: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const raw: Record<string, string | undefined> = {};
  for (const key of FORM_KEYS) {
    const value = formData.get(key);
    raw[key] = typeof value === "string" ? value : undefined; // files and missing keys ignored
  }

  const parsed = parseCheckoutSubmission(raw);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors };

  return { status: "not-open" };
}
