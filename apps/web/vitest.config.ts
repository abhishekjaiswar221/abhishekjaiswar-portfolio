import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  /* the database test starts its own Postgres in memory, which can take more
     than the default 10 seconds */
  test: { hookTimeout: 60_000, testTimeout: 30_000 },
});
