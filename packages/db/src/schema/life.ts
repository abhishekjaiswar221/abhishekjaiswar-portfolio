/* Off-screen: photos, the watching list and the places on the globe */
import { sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  integer,
  pgTable,
  text,
} from "drizzle-orm/pg-core";
import { active, id, position, timestamps } from "./columns";

export const photos = pgTable("photos", {
  id,
  src: text("src").notNull(),
  alt: text("alt").notNull(),
  caption: text("caption").notNull(),
  position,
  active,
  ...timestamps,
});

export const watching = pgTable("watching", {
  id,
  title: text("title").notNull(),
  note: text("note").notNull(),
  position,
  active,
  ...timestamps,
});

export const pins = pgTable(
  "pins",
  {
    id,
    name: text("name").notNull(),
    year: integer("year").notNull(),
    lat: doublePrecision("lat").notNull(),
    lon: doublePrecision("lon").notNull(),
    photo: text("photo").notNull(),
    note: text("note").notNull(),
    position,
    active,
    ...timestamps,
  },
  (t) => [
    check("pins_lat_range", sql`${t.lat} between -90 and 90`),
    check("pins_lon_range", sql`${t.lon} between -180 and 180`),
  ],
);
