// Counts rate-limited attempts in the database, so the limit holds across every serverless
// instance. Visitors are stored as a salted SHA-256 hash of their IP: the raw address never
// reaches the database, and without the secret salt the hashes can't be reversed by guessing.
import "server-only";

import { createHash } from "node:crypto";

import { db } from "@/lib/db";
import { RATE_LIMITS, type RateLimitBucket, retryAfterSeconds } from "@/lib/domain/rate-limit";

const KEEP_HITS_MS = 24 * 60 * 60_000;

function hashVisitor(key: string): string {
  const salt = process.env.RATE_LIMIT_SALT;
  if (!salt || salt.length < 16) {
    throw new Error("RATE_LIMIT_SALT is not set (or too short). See .env.example.");
  }
  return createHash("sha256").update(`${salt}:${key}`).digest("hex");
}

export type RateLimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };

/**
 * Records one attempt for this key (usually the visitor's IP; for sign-ins also the email),
 * unless they already used up the limit in the current
 * window, in which case nothing is recorded and they are told how long to wait.
 */
export async function consumeRateLimit(
  bucket: RateLimitBucket,
  key: string,
): Promise<RateLimitResult> {
  const { limit, windowMs } = RATE_LIMITS[bucket];
  const keyHash = hashVisitor(key);
  const now = new Date();

  const recent = await db.rateLimitHit.findMany({
    where: { bucket, keyHash, createdAt: { gte: new Date(now.getTime() - windowMs) } },
    orderBy: { createdAt: "asc" },
    take: limit,
    select: { createdAt: true },
  });
  if (recent.length >= limit) {
    return { ok: false, retryAfterSeconds: retryAfterSeconds(recent[0].createdAt, now, windowMs) };
  }

  await db.rateLimitHit.create({ data: { bucket, keyHash } });
  // housekeeping: old attempts are no longer needed
  await db.rateLimitHit.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - KEEP_HITS_MS) } },
  });
  return { ok: true };
}
