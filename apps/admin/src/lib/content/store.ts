/* Reads and writes for any resource, and for settings. Callers check who is
   asking. */
import {
  type Database,
  type SettingKey,
  type Settings,
  settings,
} from "@repo/db";
import { asc, count, eq, inArray, max, sql } from "drizzle-orm";
import type { Resource, Row } from "./resource";

type Values = Record<string, unknown>;

export const isManual = (resource: Resource) => !resource.sort;

const orderOf = (resource: Resource) =>
  resource.sort ?? [asc(resource.table.position!), asc(resource.table.id)];

export async function listEntries(db: Database, resource: Resource) {
  const rows = await db
    .select()
    .from(resource.table)
    .orderBy(...orderOf(resource));
  return rows as Row[];
}

export async function getEntry(db: Database, resource: Resource, id: number) {
  const [row] = await db
    .select()
    .from(resource.table)
    .where(eq(resource.table.id, id));
  return (row as Row | undefined) ?? null;
}

export async function countEntries(db: Database, resource: Resource) {
  const [row] = await db
    .select({ total: count(), updatedAt: max(resource.table.updatedAt) })
    .from(resource.table);
  return {
    total: row!.total,
    updatedAt: (row!.updatedAt as Date | null) ?? null,
  };
}

/* a new entry in a hand-ordered list goes to the end */
export async function createEntry(
  db: Database,
  resource: Resource,
  values: Values,
) {
  const { table } = resource;
  const [row] = await db
    .insert(table)
    .values(
      isManual(resource)
        ? {
            ...values,
            position: sql`(select coalesce(max(${table.position}), -1) + 1 from ${table})`,
          }
        : values,
    )
    .returning({ id: table.id });
  return row!.id as number;
}

/* false when the entry has gone */
export async function updateEntry(
  db: Database,
  resource: Resource,
  id: number,
  values: Values,
) {
  const rows = await db
    .update(resource.table)
    .set(values)
    .where(eq(resource.table.id, id))
    .returning({ id: resource.table.id });
  return rows.length > 0;
}

export async function deleteEntry(
  db: Database,
  resource: Resource,
  id: number,
) {
  const rows = await db
    .delete(resource.table)
    .where(eq(resource.table.id, id))
    .returning({ id: resource.table.id });
  return rows.length > 0;
}

/* Puts a hand-ordered list in the order given and renumbers it. The ids must be
   exactly the list's own: false when it has changed meanwhile. One statement,
   so it happens completely or not at all: Neon over HTTP has no transactions. */
export async function orderEntries(
  db: Database,
  resource: Resource,
  ids: number[],
) {
  if (!isManual(resource)) return false;
  const { table } = resource;
  const rows = await listEntries(db, resource);
  const positions = new Map(rows.map((row) => [row.id, row.position]));
  const same =
    ids.length === rows.length &&
    new Set(ids).size === ids.length &&
    ids.every((id) => positions.has(id));
  if (!same) return false;

  const changed = ids.flatMap((id, position) =>
    positions.get(id) === position ? [] : [{ id, position }],
  );
  if (changed.length === 0) return true;
  const cases = changed.map(
    (row) => sql`when ${row.id}::int then ${row.position}::int`,
  );
  await db
    .update(table)
    .set({
      position: sql`case ${table.id} ${sql.join(cases, sql` `)} end`,
      /* moving a row is not editing it */
      updatedAt: sql`${table.updatedAt}`,
    } as Values)
    .where(
      inArray(
        table.id,
        changed.map((row) => row.id),
      ),
    );
  return true;
}

export async function listSettings(db: Database) {
  return db.select().from(settings);
}

/* null until it has been saved once */
export async function getSetting(db: Database, key: SettingKey) {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row ?? null;
}

export async function saveSetting(
  db: Database,
  key: SettingKey,
  value: Settings[SettingKey],
) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: new Date() },
    });
}

/* the name of the unique constraint an error broke, if that is what it was */
export function brokenConstraint(error: unknown): string | null {
  for (let e = error; e && typeof e === "object"; e = (e as Error).cause) {
    const { code, constraint } = e as { code?: string; constraint?: string };
    if (code === "23505") return constraint ?? null;
  }
  return null;
}
