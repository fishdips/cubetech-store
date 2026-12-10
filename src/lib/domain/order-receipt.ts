// What the confirmation page tells a shopper after they order: the steps that follow for their
// payment method, and a plain sentence about where the order stands. Kept here (not in the page)
// so the wording rules are tested and the admin side can reuse them later.
import { formatPrice } from "@/lib/domain/money";
import type { OrderStatus } from "@/lib/domain/order-status";
import type { PaymentMethod } from "@/lib/domain/validation";

export type NextStep = { title: string; body: string };

/** The steps after ordering, per payment method. The total is shown so nobody pays the wrong amount. */
export function nextSteps(method: PaymentMethod, totalCents: number): NextStep[] {
  const total = formatPrice(totalCents);
  const confirm: NextStep = {
    title: "We confirm your order",
    body: "We'll text or email you within the day to confirm your items and agree on a delivery time.",
  };

  switch (method) {
    case "CASH_ON_DELIVERY":
      return [
        confirm,
        {
          title: "We pack and send it",
          body: "Your order is prepared fresh and handed to our rider.",
        },
        {
          title: `Pay ${total} on arrival`,
          body: "Pay the rider in cash when your order arrives. Exact change helps.",
        },
      ];
    case "E_WALLET":
    case "BANK_TRANSFER": {
      const where = method === "E_WALLET" ? "our e-wallet number" : "our bank account details";
      return [
        { ...confirm, body: `${confirm.body} The message includes ${where}.` },
        {
          title: `Send ${total}`,
          body: "Pay the exact amount, then reply with the reference number so we can match it.",
        },
        {
          title: "We pack and send it",
          body: "Once the payment shows up on our side, your order is prepared and sent.",
        },
      ];
    }
  }
}

/** One sentence about the order's current status, written for the customer. */
export function statusNote(status: OrderStatus): string {
  switch (status) {
    case "PENDING":
      return "We've received your order and will confirm it soon.";
    case "CONFIRMED":
      return "Your order is confirmed. We'll start preparing it shortly.";
    case "PREPARING":
      return "We're packing your order now.";
    case "SHIPPED":
      return "Your order is on its way.";
    case "COMPLETED":
      return "Your order was delivered. Salamat, suki!";
    case "CANCELLED":
      return "This order was cancelled. Nothing more is needed from you.";
  }
}

/** "Ana Maria Santos" -> "Ana", used to greet the customer by name. */
export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? "";
}
