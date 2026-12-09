// Prisma CLI configuration (migrations, seeding, client generation).
// Prisma 7 no longer reads .env by itself, so we load it here.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // Migrations use the session-mode connection (DIRECT_URL): one stable connection for the
  // whole run. The running app uses DATABASE_URL instead (see src/lib/db.ts).
  datasource: {
    url: env("DIRECT_URL"),
  },
});
