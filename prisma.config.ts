// Prisma 7 configuration. The Prisma CLI (migrate, seed, studio) connects with DIRECT_URL
// (Supabase session/direct connection, port 5432). The running app uses DATABASE_URL
// (Supabase transaction pooler, port 6543) through the pg driver adapter in src/lib/prisma.ts.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"],
  },
});
