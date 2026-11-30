import { defineConfig } from "eslint/config";
import { nextConfig } from "@repo/eslint-config/next";

export default defineConfig([...nextConfig]);
