import { globalIgnores } from "eslint/config";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";

/**
 * Shared ESLint config for TypeScript packages that are not Next.js apps.
 * Prettier's config must stay last: it switches off rules that fight the formatter.
 */
export const libraryConfig = [
  ...nextTs,
  eslintConfigPrettier,
  globalIgnores(["migrations/**"]),
];
