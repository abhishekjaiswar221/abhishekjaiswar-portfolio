/* pnpm seed            loads the content into the database in packages/db/.env
   pnpm seed --dry-run  loads it into a throwaway in-memory database instead */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createDb } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import { seedContent } from "./seed-content";

if (process.argv.includes("--dry-run")) {
  const test = await createTestDb();
  console.table(await seedContent(test.db));
  await test.close();
} else {
  const envFile = fileURLToPath(
    new URL("../../../packages/db/.env", import.meta.url),
  );
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Set DATABASE_URL in packages/db/.env, or use --dry-run.");
    process.exit(1);
  }
  console.table(await seedContent(createDb(url)));
}
