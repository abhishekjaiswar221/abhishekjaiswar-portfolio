import "server-only";
import { createDb } from "@repo/db";
import { cache } from "react";
import { env } from "./env";

/* one client per request; the HTTP driver holds no open connection */
export const getDb = cache(() => createDb(env("DATABASE_URL")));
