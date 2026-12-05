/* Columns shared by the content tables */
import { boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const id = integer("id").primaryKey().generatedAlwaysAsIdentity();

/* manual order within a list, lowest first */
export const position = integer("position").notNull().default(0);

/* off keeps an entry in the admin and leaves it off the site */
export const active = boolean("active").notNull().default(true);

export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};
