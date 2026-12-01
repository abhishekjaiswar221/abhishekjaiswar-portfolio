/* Better Auth's own endpoints, including the one GitHub sends people back to */
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth/server";

export const { GET, POST } = toNextJsHandler((request) =>
  getAuth().handler(request),
);
