// Prisma CLI configuration (migrations, seeding, client generation).
// Prisma 7 no longer reads .env by itself, so we load it here.
import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations use the session-mode connection (DIRECT_URL): one stable connection for the
// whole run. The running app uses DATABASE_URL instead (see src/lib/db.ts).
//
// DIRECT_URL is only needed by commands that talk to the database (migrate, seed, studio).
// `prisma generate` runs on every install, including Vercel builds, where we deliberately do
// not store DIRECT_URL, so the datasource is only configured when the variable is present.
const directUrl = process.env.DIRECT_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  ...(directUrl ? { datasource: { url: directUrl } } : {}),
});
