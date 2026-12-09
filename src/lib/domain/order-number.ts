// Order identifiers.
//
// - Order number, e.g. "KK-20261209-7Q4M": shown to the customer and admin. Easy to read out
//   loud: date in Philippine time + 4 characters without look-alikes (no 0/O, 1/I/L).
//   It is NOT secret, so it is never enough on its own to open an order page.
// - Public token: 32 random URL-safe characters (192 bits) used in the confirmation link.
//   Impossible to guess, so one customer cannot open another customer's order.
//
// Uses the Web Crypto API (crypto.getRandomValues), available in Node 24 and browsers.

const ORDER_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // 31 characters
const ORDER_CODE_LENGTH = 4;
const TOKEN_BYTES = 24; // 24 bytes -> 32 base64url characters

export type RandomBytes = (length: number) => Uint8Array;

const secureRandomBytes: RandomBytes = (length) => crypto.getRandomValues(new Uint8Array(length));

const manilaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "20261209" for the calendar date in the Philippines at the given moment. */
export function manilaDateStamp(at: Date): string {
  return manilaDate.format(at).replaceAll("-", ""); // en-CA formats as YYYY-MM-DD
}

/** Picks characters uniformly: bytes that would bias the result are thrown away. */
function randomCode(length: number, randomBytes: RandomBytes): string {
  const limit = 256 - (256 % ORDER_CODE_ALPHABET.length); // 248: largest multiple of 31
  let code = "";
  while (code.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < limit && code.length < length) {
        code += ORDER_CODE_ALPHABET[byte % ORDER_CODE_ALPHABET.length];
      }
    }
  }
  return code;
}

/**
 * New order number. Collisions are possible but rare (923,521 codes per day); the database
 * has a unique index on order_number and checkout retries with a fresh number if one occurs.
 */
export function generateOrderNumber(
  at: Date = new Date(),
  randomBytes: RandomBytes = secureRandomBytes,
): string {
  return `KK-${manilaDateStamp(at)}-${randomCode(ORDER_CODE_LENGTH, randomBytes)}`;
}

export function generatePublicToken(randomBytes: RandomBytes = secureRandomBytes): string {
  const bytes = randomBytes(TOKEN_BYTES);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

const ORDER_NUMBER_PATTERN = new RegExp(
  `^KK-\\d{8}-[${ORDER_CODE_ALPHABET}]{${ORDER_CODE_LENGTH}}$`,
);
const PUBLIC_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/;

export function isOrderNumber(value: string): boolean {
  return ORDER_NUMBER_PATTERN.test(value);
}

/** Check a token from a URL before using it in a database query. */
export function isPublicToken(value: string): boolean {
  return PUBLIC_TOKEN_PATTERN.test(value);
}
