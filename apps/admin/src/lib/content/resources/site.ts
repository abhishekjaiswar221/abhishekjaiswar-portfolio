import { links, socials } from "@repo/db";
import { linkSchema, socialSchema } from "@repo/validators";
import { defineResource } from "../resource";

export const socialsResource = defineResource({
  slug: "socials",
  title: "Social links",
  noun: "social link",
  place: "Contact section, footer and links page, in this order",
  table: socials,
  schema: socialSchema,
  taken: { socials_label_unique: "label" },
  fields: [
    {
      name: "label",
      label: "Name",
      kind: "text",
      help: "Such as GitHub or LinkedIn.",
    },
    {
      name: "href",
      label: "Address",
      kind: "url",
      help: "The full address, starting with https://.",
    },
  ],
  summary: (row) => ({ title: row.label, detail: row.href }),
});

export const linksResource = defineResource({
  slug: "links",
  title: "Links page",
  noun: "link",
  place: "Rows on the links page, in this order",
  table: links,
  schema: linkSchema,
  fields: [
    { name: "title", label: "Title", kind: "text" },
    {
      name: "sub",
      label: "Second line",
      kind: "text",
      help: "A few words about where it leads.",
    },
    {
      name: "href",
      label: "Address",
      kind: "url",
      help: "A page on this site, such as /notes, or a full https:// address.",
    },
  ],
  summary: (row) => ({ title: row.title, detail: row.sub }),
});
