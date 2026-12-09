// The one shared database client for the whole app.
import "server-only"; // build fails if a browser component ever imports this file

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

// Supabase signs its TLS certificates with its own root CA (public, committed in the repo).
// Trusting exactly that CA keeps the connection encrypted AND verified.
const supabaseCa = readFileSync(join(process.cwd(), "prisma/certs/supabase-ca.crt"), "utf8");

function createClient() {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");

  // pgbouncer / connection_limit are hints for the pooler setup, not settings the pg driver
  // understands, so we read connection_limit ourselves and strip both from the URL.
  const url = new URL(raw);
  const max = Number(url.searchParams.get("connection_limit") ?? 5);
  url.searchParams.delete("pgbouncer");
  url.searchParams.delete("connection_limit");

  const adapter = new PrismaPg({
    connectionString: url.toString(),
    max,
    ssl: { ca: supabaseCa },
  });
  return new PrismaClient({ adapter });
}

// In development Next.js reloads modules on every save. Keeping the client on globalThis means
// we reuse one client instead of opening new connections on each reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
