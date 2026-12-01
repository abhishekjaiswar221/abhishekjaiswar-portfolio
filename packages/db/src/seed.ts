/* Helpers for first-time data loading */
import type { PgTable } from "drizzle-orm/pg-core";
import type { Database } from "./index";

/* Inserts the rows only when the table has none, so a re-run never overwrites
   or duplicates what has since been edited. Returns the number inserted. */
export async function insertIfEmpty<T extends PgTable>(
  db: Database,
  table: T,
  rows: T["$inferInsert"][],
): Promise<number> {
  const existing = await db
    .select()
    .from(table as PgTable)
    .limit(1);
  if (existing.length > 0 || rows.length === 0) return 0;
  await db.insert(table).values(rows);
  return rows.length;
}
