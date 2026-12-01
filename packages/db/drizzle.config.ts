import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./migrations",
  /* only `migrate` and `studio` connect; `generate` works without a URL */
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
});
