// Money helpers. All amounts are whole centavos (PHP 120.00 = 12000).
//
// Why: JavaScript numbers are binary floating point, so 0.1 + 0.2 === 0.30000000000000004.
// Whole numbers add exactly, so every calculation here uses integers and text is only
// produced at the very end by formatPrice().

/** Highest price accepted anywhere in the app: PHP 1,000,000.00 */
export const MAX_PRICE_CENTS = 100_000_000;

/** True for a whole, non-negative, safe integer amount of centavos. */
export function isCents(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

/**
 * Turns user-typed text into centavos without ever using floating point.
 * Accepts "85", "85.5", "85.50", "1,234.50" and an optional "PHP"/"₱" prefix.
 * Returns null for anything else (negative, more than 2 decimals, letters, too large).
 */
export function parsePrice(input: string): number | null {
  const text = input.trim().replace(/^(php|₱)\s*/i, "");
  // digits with optional thousands commas, then optional . and 1-2 decimals
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) return null;

  const pesos = Number(match[1].replaceAll(",", ""));
  const centavos = Number((match[2] ?? "").padEnd(2, "0"));
  const cents = pesos * 100 + centavos;

  return isCents(cents) && cents <= MAX_PRICE_CENTS ? cents : null;
}

/** unit price x quantity, for one cart or order line. */
export function lineTotal(unitPriceCents: number, quantity: number): number {
  if (!isCents(unitPriceCents)) throw new RangeError(`Invalid price: ${unitPriceCents}`);
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    throw new RangeError(`Invalid quantity: ${quantity}`);
  }
  return unitPriceCents * quantity;
}

export type PricedLine = { unitPriceCents: number; quantity: number };

/** Sum of all line totals. In this store subtotal = total (no shipping, tax or vouchers). */
export function cartTotal(lines: readonly PricedLine[]): number {
  return lines.reduce((sum, line) => sum + lineTotal(line.unitPriceCents, line.quantity), 0);
}

const groupThousands = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 });

/** 32550 -> "PHP 325.50", 123450 -> "PHP 1,234.50". The only place cents become text. */
export function formatPrice(cents: number): string {
  if (!Number.isSafeInteger(cents)) throw new RangeError(`Invalid amount: ${cents}`);
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const pesos = Math.trunc(abs / 100); // integer division, exact for safe integers
  const centavos = String(abs % 100).padStart(2, "0");
  return `${sign}PHP ${groupThousands.format(pesos)}.${centavos}`;
}

/** 8550 -> "85.50": the value to pre-fill a price input when editing a product. */
export function centsToInput(cents: number): string {
  return formatPrice(cents).replace(/^PHP /, "").replaceAll(",", "");
}
