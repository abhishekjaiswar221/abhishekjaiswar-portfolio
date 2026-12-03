import { photos, pins, watching } from "@repo/db";
import { photoSchema, pinSchema, watchingSchema } from "@repo/validators";
import { defineResource } from "../resource";
import { imageHelp } from "./shared";

export const photosResource = defineResource({
  slug: "photos",
  title: "Photos",
  noun: "photo",
  place: "Off-screen, on the home page, in this order",
  table: photos,
  schema: photoSchema,
  fields: [
    {
      name: "src",
      label: "Photo",
      kind: "image",
      help: `${imageHelp} It is cropped to 3:2.`,
    },
    {
      name: "alt",
      label: "Description",
      kind: "text",
      help: "Read aloud to people who cannot see the photo.",
    },
    {
      name: "caption",
      label: "Caption",
      kind: "text",
      help: "Written under it, such as goa · 2023.",
    },
  ],
  summary: (row) => ({ title: row.caption, detail: row.alt }),
});

export const watchingResource = defineResource({
  slug: "watching",
  title: "Watching",
  noun: "show",
  place: "Off-screen, on the home page, in this order",
  table: watching,
  schema: watchingSchema,
  fields: [
    { name: "title", label: "Title", kind: "text" },
    {
      name: "note",
      label: "Note",
      kind: "text",
      help: "A few words, such as rewatch or ep 22 / 28.",
    },
  ],
  summary: (row) => ({ title: row.title, detail: row.note }),
});

export const pinsResource = defineResource({
  slug: "pins",
  title: "Globe pins",
  noun: "pin",
  place: "The globe on the home page, in this order",
  table: pins,
  schema: pinSchema,
  fields: [
    { name: "name", label: "Place", kind: "text" },
    { name: "year", label: "Year", kind: "number" },
    {
      name: "lat",
      label: "Latitude",
      kind: "number",
      signed: true,
      help: "Such as 15.49. South of the equator starts with a minus.",
    },
    {
      name: "lon",
      label: "Longitude",
      kind: "number",
      signed: true,
      help: "Such as 73.83. West of Greenwich starts with a minus.",
    },
    { name: "photo", label: "Photo", kind: "image", help: imageHelp },
    { name: "note", label: "Note", kind: "textarea", rows: 3 },
  ],
  summary: (row) => ({
    title: row.name,
    detail: row.note,
    tag: String(row.year),
  }),
});
