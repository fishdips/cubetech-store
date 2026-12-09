// Checkout form validation, shared by the browser (a message under each field as the shopper
// goes) and the server (the real check of the whole submission). The rules themselves live in
// validation.ts; this file applies them field by field and reads a submitted form.
import {
  type CheckoutInput,
  checkoutCustomerSchema,
  checkoutSchema,
  fieldErrors,
} from "./validation";

/** The fields a shopper fills in (the honeypot "website" is not one of them). */
export const CHECKOUT_FIELDS = [
  "customerName",
  "email",
  "phone",
  "address",
  "paymentMethod",
  "notes",
] as const;
export type CheckoutField = (typeof CHECKOUT_FIELDS)[number];

export type CheckoutValues = Record<CheckoutField, string>;

export const EMPTY_CHECKOUT_VALUES: CheckoutValues = {
  customerName: "",
  email: "",
  phone: "",
  address: "",
  paymentMethod: "",
  notes: "",
};

/** The message for one field, or null when it is fine. */
export function checkFieldValue(field: CheckoutField, value: string): string | null {
  const schema = checkoutCustomerSchema.shape[field];
  const result = schema.safeParse(field === "paymentMethod" && value === "" ? undefined : value);
  return result.success ? null : (result.error.issues[0]?.message ?? "Please check this field.");
}

/** Messages for every field that has a problem, in form order. */
export function checkAllFields(values: CheckoutValues): Partial<Record<CheckoutField, string>> {
  const errors: Partial<Record<CheckoutField, string>> = {};
  for (const field of CHECKOUT_FIELDS) {
    const message = checkFieldValue(field, values[field]);
    if (message) errors[field] = message;
  }
  return errors;
}

/** A cart sent with the form is JSON in a hidden field; anything this long is not a real cart. */
export const MAX_ITEMS_JSON_LENGTH = 4000;

export type CheckoutParseResult =
  { ok: true; data: CheckoutInput } | { ok: false; errors: Record<string, string> };

/**
 * Reads a submitted checkout form (every value a string, as FormData gives them). Never throws:
 * any problem becomes a message keyed by field, "items" for the cart, or "_form".
 */
export function parseCheckoutSubmission(
  raw: Record<string, string | undefined>,
): CheckoutParseResult {
  const itemsJson = raw.items ?? "";
  if (itemsJson.length > MAX_ITEMS_JSON_LENGTH) {
    return { ok: false, errors: { items: "Your cart could not be read. Please try again." } };
  }
  let items: unknown;
  try {
    items = itemsJson ? JSON.parse(itemsJson) : [];
  } catch {
    return { ok: false, errors: { items: "Your cart could not be read. Please try again." } };
  }

  const result = checkoutSchema.safeParse({
    customerName: raw.customerName ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "",
    address: raw.address ?? "",
    paymentMethod: raw.paymentMethod || undefined,
    notes: raw.notes ?? "",
    website: raw.website ?? "",
    items,
  });
  if (result.success) return { ok: true, data: result.data };

  const errors = fieldErrors(result.error);
  // Cart problems surface as items.0.quantity etc.; show one cart-level message instead.
  const cartKey = Object.keys(errors).find((key) => key === "items" || key.startsWith("items."));
  if (cartKey) {
    const message = errors[cartKey];
    for (const key of Object.keys(errors)) if (key.startsWith("items.")) delete errors[key];
    errors.items =
      cartKey === "items"
        ? message
        : "Something in your cart is not valid. Please review your cart.";
  }
  // A filled honeypot is a bot: never say which field gave it away.
  if (errors.website) {
    return { ok: false, errors: { _form: "We couldn't send your order. Please try again." } };
  }
  return { ok: false, errors };
}
