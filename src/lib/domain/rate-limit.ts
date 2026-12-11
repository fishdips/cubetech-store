// Rate-limit rules that don't need the database: which limits exist, who the visitor is, and
// how long they have to wait. The counting itself is in src/lib/rate-limit.ts.

export const RATE_LIMITS = {
  /** placing orders: generous for a real shopper, useless for a spam script */
  checkout: { limit: 5, windowMs: 15 * 60_000 },
  /** admin sign-in attempts from one visitor: enough for typos, far too few to guess a password */
  login: { limit: 5, windowMs: 15 * 60_000 },
  /**
   * sign-in attempts for one email from anywhere, so guessing spread over many IPs is slow too.
   * The trade-off: someone could lock the admin out for 15 minutes on purpose.
   */
  loginAccount: { limit: 10, windowMs: 15 * 60_000 },
} as const;

export type RateLimitBucket = keyof typeof RATE_LIMITS;

type HeaderReader = { get(name: string): string | null };

// IPv4 or IPv6 characters only; anything else is not an address we should key on.
const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;

/**
 * The visitor's IP address, from the headers set by the hosting platform. On Vercel the first
 * entry of x-forwarded-for is the client address (Vercel overwrites the header, so a client
 * cannot forge it there). Anything unreadable becomes "unknown", which then shares one limit.
 */
export function clientIp(headers: HeaderReader): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = forwarded || headers.get("x-real-ip")?.trim() || "";
  return IP_PATTERN.test(candidate) ? candidate : "unknown";
}

/**
 * Seconds until the visitor may try again: when the oldest attempt in the window expires.
 * Always at least 1.
 */
export function retryAfterSeconds(oldestHit: Date, now: Date, windowMs: number): number {
  const freeAt = oldestHit.getTime() + windowMs;
  return Math.max(1, Math.ceil((freeAt - now.getTime()) / 1000));
}

/** "about 12 minutes" / "about a minute": for telling people how long to wait. */
export function waitText(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  return minutes <= 1 ? "about a minute" : `about ${minutes} minutes`;
}
