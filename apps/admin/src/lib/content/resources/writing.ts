import { notes } from "@repo/db";
import { noteSchema } from "@repo/validators";
import { desc } from "drizzle-orm";
import { formatDay } from "@/lib/format";
import { defineResource } from "../resource";

export const notesResource = defineResource({
  slug: "notes",
  title: "Notes",
  noun: "note",
  place: "Notes page and home page, newest first",
  table: notes,
  schema: noteSchema,
  sort: [desc(notes.date), desc(notes.id)],
  taken: { notes_slug_unique: "slug" },
  fields: [
    { name: "title", label: "Title", kind: "text" },
    {
      name: "slug",
      label: "Address",
      kind: "text",
      help: "The end of /notes/your-address. Changing it breaks links to the old one.",
    },
    {
      name: "summary",
      label: "Summary",
      kind: "textarea",
      rows: 2,
      help: "Shown in the list and in search results.",
    },
    {
      name: "category",
      label: "Category",
      kind: "text",
      help: "One word or two, such as engineering.",
    },
    {
      name: "date",
      label: "Date",
      kind: "date",
      help: "Printed on the note.",
    },
    { name: "minutes", label: "Minutes to read", kind: "number" },
    {
      name: "body",
      label: "Body",
      kind: "markdown",
      optional: true,
      help: "Markdown. Start headings with ##, as the title is already the main one.",
    },
    {
      name: "cta",
      label: "Line under the note",
      kind: "text",
      optional: true,
      help: "Shown above the button that leads to the contact form.",
    },
    {
      name: "status",
      label: "Status",
      kind: "select",
      options: [
        { value: "draft", label: "Draft, seen only here" },
        { value: "published", label: "Published on the site" },
      ],
    },
  ],
  summary: (row) => ({
    title: row.title,
    detail: `${formatDay(row.date)}, ${row.category}`,
    tag: row.status,
  }),
});
