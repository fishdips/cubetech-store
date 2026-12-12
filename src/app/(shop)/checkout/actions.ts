"use server";

// Receives the checkout form and places the order. The browser already checked each field, but a
// request can be sent without the browser, so everything is validated again here; then the
// visitor's rate limit is checked, and placeOrder re-prices the cart from the database and saves
// the order in one transaction.
import { headers } from "next/headers";

import { CHECKOUT_FIELDS, parseCheckoutSubmission } from "@/lib/domain/checkout-form";
import { orderProblemText } from "@/lib/domain/order";
import { clientIp, waitText } from "@/lib/domain/rate-limit";
import { placeOrder } from "@/lib/orders";
import { consumeRateLimit } from "@/lib/rate-limit";

export type CheckoutState =
  | { status: "idle" }
  | { status: "invalid"; errors: Record<string, string> }
  /** products, stock or prices changed since the shopper saw them; nothing was ordered */
  | { status: "changed"; problems: string[] }
  | { status: "limited"; wait: string }
  | { status: "failed" }
  /** set by the form itself: the connection dropped, so no answer came back */
  | { status: "unreachable" }
  | { status: "placed"; orderNumber: string; publicToken: string };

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

  try {
    const limit = await consumeRateLimit("checkout", clientIp(await headers()));
    if (!limit.ok) return { status: "limited", wait: waitText(limit.retryAfterSeconds) };

    const result = await placeOrder(parsed.data);
    if (!result.ok) return { status: "changed", problems: result.problems.map(orderProblemText) };
    return { status: "placed", orderNumber: result.orderNumber, publicToken: result.publicToken };
  } catch (error) {
    // Log for the developer without customer details; the shopper gets a calm retry message.
    console.error("checkout failed:", error instanceof Error ? error.message : error);
    return { status: "failed" };
  }
}
