/* A resource is one kind of content: its table, the schema its form must pass
   and how a row reads in the list. The list, form and actions are shared. */
import type { SQL } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";
import type { z } from "zod";
import type { Field } from "./fields";

export type ContentTable = PgTable & {
  id: AnyPgColumn;
  updatedAt: AnyPgColumn;
  position?: AnyPgColumn;
  /* where an entry can be switched off */
  active?: AnyPgColumn;
};

/* the columns a form is responsible for */
type Input<T extends ContentTable> = Omit<
  T["$inferInsert"],
  "id" | "position" | "active" | "createdAt" | "updatedAt"
>;

export type Row = { id: number; updatedAt: Date } & Record<string, unknown>;

export type Summary = { title: string; detail?: string; tag?: string };

type Definition<T extends ContentTable> = {
  /* the URL segment */
  slug: string;
  title: string;
  /* singular, lower case: "testimonial" */
  noun: string;
  /* where it shows on the site */
  place: string;
  table: T;
  schema: z.ZodType<Input<T>>;
  fields: readonly Field[];
  /* leave out for a list ordered by hand, which needs a position column */
  sort?: SQL[];
  summary(row: T["$inferSelect"]): Summary;
  /* unique constraint name to the field that caused it */
  taken?: Record<string, string>;
};

export type Resource = Omit<Definition<ContentTable>, "schema" | "summary"> & {
  schema: z.ZodType<Record<string, unknown>>;
  summary(row: Row): Summary;
};

/* checks the schema against the table, then forgets the table's exact type */
export const defineResource = <T extends ContentTable>(
  definition: Definition<T>,
) => definition as unknown as Resource;
