// Validation rules shared by the browser (instant feedback) and the server (the real check).
//
// The browser can be bypassed, so every server action parses its input with these schemas
// again. Limits here also stop abuse: oversized text, huge quantities, bot submissions.
import { z } from "zod";

import { MAX_PRICE_CENTS, parsePrice } from "./money";

// ---------------------------------------------------------------------------------------------
// Limits
// ---------------------------------------------------------------------------------------------

export const LIMITS = {
  /** anti-hoarding: most units of one product in a single order */
  maxQuantityPerLine: 10,
  /** most different products in a single order */
  maxLinesPerOrder: 20,
  customerName: 100,
  email: 254,
  phone: 30,
  address: 300,
  notes: 500,
  productName: 120,
  productDescription: 2000,
  imageUrl: 500,
  categoryName: 60,
  maxStock: 100_000,
} as const;

// ---------------------------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------------------------

export const PAYMENT_METHODS = ["CASH_ON_DELIVERY", "E_WALLET", "BANK_TRANSFER"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH_ON_DELIVERY: "Cash on Delivery",
  E_WALLET: "E-Wallet",
  BANK_TRANSFER: "Bank Transfer",
};

/** "  Ana@Example.COM " -> "ana@example.com": one customer per address, whatever the case. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Collapses inner whitespace: "  Coffee    Beans " -> "Coffee Beans" */
function tidy(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** "Coffee Beans" -> "coffee beans": the value behind the case-insensitive unique index. */
export function categoryNameKey(name: string): string {
  return tidy(name).toLowerCase();
}

/** Required single-line text: trimmed, inner spaces collapsed, not blank, not too long. */
const requiredText = (label: string, max: number) =>
  z
    .string({ error: `Please enter ${label}.` })
    .transform(tidy)
    .pipe(
      z
        .string()
        .min(1, { error: `Please enter ${label}.` })
        .max(max, { error: `Keep ${label} under ${max} characters.` }),
    );

/** Accepts a whole number given as a number or as digits in a form field ("12"). */
const wholeNumber = (message: string) =>
  z
    .union([z.number(), z.string().trim().regex(/^\d+$/, { error: message })], { error: message })
    .transform(Number)
    .pipe(z.number().int({ error: message }));

// ---------------------------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------------------------

/** Digits plus common phone punctuation: +63 917 123 4567, (02) 8123-4567, 0917.123.4567 */
const PHONE_CHARS = /^\+?[\d\s().-]+$/;

export const checkoutCustomerSchema = z.object({
  customerName: requiredText("your name", LIMITS.customerName),
  email: z
    .string({ error: "Please enter your email address." })
    .transform(normalizeEmail)
    .pipe(
      z
        .string()
        .min(1, { error: "Please enter your email address." })
        .max(LIMITS.email, { error: "That email address is too long." })
        .pipe(z.email({ error: "Please enter a valid email address, like ana@example.com." })),
    ),
  phone: z
    .string({ error: "Please enter your contact number." })
    .trim()
    .min(1, { error: "Please enter your contact number." })
    .max(LIMITS.phone, { error: "That contact number is too long." })
    .regex(PHONE_CHARS, { error: "Use digits, spaces, +, -, ( ) only." })
    .refine((phone) => /^\d{7,15}$/.test(phone.replace(/\D/g, "")), {
      error: "A contact number has 7 to 15 digits.",
    }),
  address: z
    .string({ error: "Please enter your delivery address." })
    .transform(tidy)
    .pipe(
      z
        .string()
        .min(1, { error: "Please enter your delivery address." })
        .min(10, { error: "Please enter your full delivery address." })
        .max(LIMITS.address, { error: `Keep the address under ${LIMITS.address} characters.` }),
    ),
  paymentMethod: z.enum(PAYMENT_METHODS, { error: "Please choose a payment method." }),
  notes: z
    .string()
    .trim()
    .max(LIMITS.notes, { error: `Keep notes under ${LIMITS.notes} characters.` })
    .optional()
    .transform((notes) => (notes ? notes : undefined)),
  /**
   * Honeypot: a field hidden from people with CSS. Humans leave it empty; simple bots fill
   * every field. Anything in it means the submission is rejected.
   */
  website: z.string().max(0, { error: "Please try again." }).optional(),
});

export const cartLineSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z
    .number({ error: "Quantity must be a number." })
    .int({ error: "Quantity must be a whole number." })
    .min(1, { error: "Quantity must be at least 1." })
    .max(LIMITS.maxQuantityPerLine, {
      error: `You can order up to ${LIMITS.maxQuantityPerLine} of each item.`,
    }),
  /** price the customer saw; the server compares it with the database to detect changes */
  unitPriceCents: z.number().int().positive().max(MAX_PRICE_CENTS),
});

export const cartSchema = z
  .array(cartLineSchema)
  .min(1, { error: "Your cart is empty." })
  .max(LIMITS.maxLinesPerOrder, {
    error: `An order can have up to ${LIMITS.maxLinesPerOrder} different items.`,
  })
  .refine((lines) => new Set(lines.map((l) => l.productId)).size === lines.length, {
    error: "The same product appears twice in the cart.",
  });

export const checkoutSchema = checkoutCustomerSchema.extend({ items: cartSchema });

export type CheckoutCustomer = z.infer<typeof checkoutCustomerSchema>;
export type CartLine = z.infer<typeof cartLineSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;

// ---------------------------------------------------------------------------------------------
// Admin: products and categories
// ---------------------------------------------------------------------------------------------

/**
 * Only bundled images ("/images/...") or files in a Supabase Storage public bucket. Arbitrary
 * URLs are refused so the site never loads images from hosts we don't control.
 */
export function isAllowedImageUrl(value: string): boolean {
  if (/^\/images\/[\w./-]+$/.test(value) && !value.includes("..")) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      /^[a-z0-9]+\.supabase\.co$/.test(url.hostname) &&
      url.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}

/** Checkbox values from HTML forms: "on" / "true" when ticked, missing when not. */
const checkbox = z
  .union([z.boolean(), z.literal("on"), z.literal("true"), z.literal("false")])
  .optional()
  .transform((value) => value === true || value === "on" || value === "true");

export const productInputSchema = z.object({
  name: requiredText("a product name", LIMITS.productName),
  description: z
    .string({ error: "Please enter a description." })
    .trim()
    .min(1, { error: "Please enter a description." })
    .max(LIMITS.productDescription, {
      error: `Keep the description under ${LIMITS.productDescription} characters.`,
    }),
  imageUrl: z
    .string({ error: "Please add an image." })
    .trim()
    .min(1, { error: "Please add an image." })
    .max(LIMITS.imageUrl, { error: "That image address is too long." })
    .refine(isAllowedImageUrl, {
      error: "Use a bundled image (/images/...) or a Supabase Storage public URL.",
    }),
  categoryId: wholeNumber("Please choose a category.").pipe(
    z.number().positive({ error: "Please choose a category." }),
  ),
  /** typed by the admin as "85.50"; stored as 8550 centavos */
  priceCents: z.union([z.string(), z.number()]).transform((value, ctx) => {
    const cents = typeof value === "number" ? value : parsePrice(value);
    if (cents === null || !Number.isSafeInteger(cents) || cents <= 0 || cents > MAX_PRICE_CENTS) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a price greater than 0, like 85.50.",
      });
      return z.NEVER;
    }
    return cents;
  }),
  stock: wholeNumber("Stock must be a whole number (0 or more).").pipe(
    z
      .number()
      .min(0, { error: "Stock must be a whole number (0 or more)." })
      .max(LIMITS.maxStock, { error: `Stock can be at most ${LIMITS.maxStock}.` }),
  ),
  isActive: checkbox,
  isFeatured: checkbox,
});

export const categoryInputSchema = z.object({
  name: requiredText("a category name", LIMITS.categoryName),
});

export type ProductInput = z.infer<typeof productInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;

// ---------------------------------------------------------------------------------------------
// Errors for forms
// ---------------------------------------------------------------------------------------------

/** { email: "Please enter a valid email address…" }: first message per field, for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join(".") : "_form";
    result[key] ??= issue.message;
  }
  return result;
}
