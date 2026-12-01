import { sql } from "drizzle-orm";
import {
  check,
  date,
  integer,
  pgEnum,
  pgTable,
  text,
} from "drizzle-orm/pg-core";
import { id, timestamps } from "./columns";

/* a draft is visible only in the admin */
export const noteStatus = pgEnum("note_status", ["draft", "published"]);

export const notes = pgTable(
  "notes",
  {
    id,
    slug: text("slug").notNull().unique(),
    /* the date printed on the post */
    date: date("date", { mode: "string" }).notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    category: text("category").notNull(),
    minutes: integer("minutes").notNull(),
    status: noteStatus("status").notNull().default("draft"),
    /* Markdown; null while the note is listed but not written yet */
    body: text("body"),
    /* the line above the button under the post */
    cta: text("cta"),
    ...timestamps,
  },
  (t) => [
    check("notes_slug_format", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    check("notes_minutes_positive", sql`${t.minutes} > 0`),
  ],
);
