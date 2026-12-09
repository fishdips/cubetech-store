// The one shared database client for the whole app.
import "server-only"; // build fails if a browser component ever imports this file

import type { PrismaClient } from "@/generated/prisma/client";
import { createPrismaClient } from "@/lib/prisma-client";

// In development Next.js reloads modules on every save. Keeping the client on globalThis means
// we reuse one client instead of opening new connections on each reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
