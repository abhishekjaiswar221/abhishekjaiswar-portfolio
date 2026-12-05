/* Which uploads nothing points at any more, and deleting them. Replacing a
   picture or deleting an entry leaves its file in the bucket. */
import * as schema from "@repo/db";
import type { Database } from "@repo/db";
import type { Storage, StoredFile } from "@repo/storage";
import { is } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";

/* a new upload may belong to a form that has not been saved yet */
export const GRACE_MS = 24 * 60 * 60 * 1000;

type Bucket = Pick<Storage, "list" | "remove">;

/* Everything the database holds, as one text. Every table is read, so a table
   or column added later is covered without being listed here. A read that
   fails stops the whole check: half an answer would call used files unused. */
async function everything(db: Database) {
  const tables = Object.values(schema).filter((value) => is(value, PgTable));
  const rows = await Promise.all(
    tables.map((table) => db.select().from(table as PgTable)),
  );
  return JSON.stringify(rows);
}

export async function surveyFiles(
  storage: Bucket,
  db: Database,
  now = Date.now(),
) {
  /* the bucket first, so anything saved in between still counts as used */
  const files = await storage.list();
  const text = await everything(db);
  /* a name ends in random characters, so finding it means it is referred to */
  const loose = files.filter((file) => !text.includes(file.name));
  const isNew = (file: StoredFile) => now - file.uploaded.getTime() < GRACE_MS;
  return {
    total: files.length,
    used: files.length - loose.length,
    recent: loose.filter(isNew).length,
    unused: loose
      .filter((file) => !isNew(file))
      .sort((a, b) => b.uploaded.getTime() - a.uploaded.getTime()),
  };
}

/* Deletes those of the chosen files that are still unused now, whatever the
   page showed when they were ticked. */
export async function deleteUnused(
  storage: Bucket,
  db: Database,
  chosen: string[],
  now = Date.now(),
) {
  const { unused } = await surveyFiles(storage, db, now);
  const wanted = new Set(chosen);
  const targets = unused.filter((file) => wanted.has(file.name));
  let deleted = 0;
  /* one at a time: the list is short, and R2 is not flooded */
  for (const file of targets) {
    try {
      await storage.remove(file.name);
      deleted += 1;
    } catch (error) {
      console.error(`${file.name} could not be deleted:`, error);
    }
  }
  return {
    deleted,
    failed: targets.length - deleted,
    kept: wanted.size - targets.length,
  };
}
