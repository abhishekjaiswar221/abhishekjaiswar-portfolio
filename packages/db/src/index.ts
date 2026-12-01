import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export * from "./schema";

/* any Postgres driver Drizzle supports, with this schema */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

/* Neon over HTTP, which runs on both Cloudflare Workers and Vercel. The caller
   passes the URL, so importing this module never needs one. */
export function createDb(url: string) {
  return drizzle({ client: neon(url), schema });
}
