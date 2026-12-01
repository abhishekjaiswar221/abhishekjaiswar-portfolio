import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  /* each database test starts its own Postgres in memory, which takes more than
     the default 10 seconds when several files do it at once */
  test: { hookTimeout: 60_000, testTimeout: 30_000 },
});
