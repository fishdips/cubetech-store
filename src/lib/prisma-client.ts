// Builds a Prisma client connected to Supabase. Shared by the app (src/lib/db.ts) and by
// command-line scripts such as the seed, which cannot import the server-only db.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

export function createPrismaClient(connectionUrl = process.env.DATABASE_URL) {
  if (!connectionUrl) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  }

  // pgbouncer / connection_limit are hints for the pooler setup, not settings the pg driver
  // understands, so we read connection_limit ourselves and strip both from the URL.
  const url = new URL(connectionUrl);
  const max = Number(url.searchParams.get("connection_limit") ?? 5);
  url.searchParams.delete("pgbouncer");
  url.searchParams.delete("connection_limit");

  // Supabase signs its TLS certificates with its own root CA (public, committed in the repo).
  // Trusting exactly that CA keeps the connection encrypted AND verified.
  const ca = readFileSync(join(process.cwd(), "prisma/certs/supabase-ca.crt"), "utf8");

  const adapter = new PrismaPg({ connectionString: url.toString(), max, ssl: { ca } });
  return new PrismaClient({ adapter });
}
