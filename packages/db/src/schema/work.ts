/* The work side of the site: client projects, repos, products, services,
   testimonials, experience and the tool stack. */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  pgEnum,
  pgTable,
  text,
} from "drizzle-orm/pg-core";
import { active, id, position, timestamps } from "./columns";

export const projectStatus = pgEnum("project_status", [
  "live",
  "shipping",
  "archived",
]);

export const projects = pgTable("projects", {
  id,
  /* the entry number printed on the card; newest is highest */
  no: integer("no").notNull().unique(),
  /* shown as month and year */
  date: date("date", { mode: "string" }).notNull(),
  title: text("title").notNull(),
  status: projectStatus("status").notNull(),
  /* outcome line: "→ {value}{suffix} {text}" */
  outcomeValue: integer("outcome_value").notNull(),
  outcomeSuffix: text("outcome_suffix").notNull(),
  outcomeText: text("outcome_text").notNull(),
  stack: text("stack").array().notNull(),
  shot: text("shot").notNull(),
  siteUrl: text("site_url"),
  codeUrl: text("code_url"),
  active,
  ...timestamps,
});

export const repoKind = pgEnum("repo_kind", ["client", "product", "tool"]);

export const repos = pgTable("repos", {
  id,
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  kind: repoKind("kind").notNull(),
  topics: text("topics").array().notNull(),
  language: text("language").notNull(),
  /* null for a private repo: no stars and no code link to show */
  stars: integer("stars"),
  /* date of the last push */
  pushedOn: date("pushed_on", { mode: "string" }).notNull(),
  archived: boolean("archived").notNull().default(false),
  homepage: text("homepage"),
  codeUrl: text("code_url"),
  active,
  ...timestamps,
});

export const productStatus = pgEnum("product_status", ["live", "archived"]);

export const products = pgTable("products", {
  id,
  name: text("name").notNull(),
  /* free text, e.g. "2025 → now" */
  years: text("years").notNull(),
  blurb: text("blurb").notNull(),
  status: productStatus("status").notNull(),
  position,
  active,
  ...timestamps,
});

export const services = pgTable("services", {
  id,
  title: text("title").notNull(),
  text: text("text").notNull(),
  position,
  active,
  ...timestamps,
});

/* how a project runs, in order */
export const processSteps = pgTable("process_steps", {
  id,
  title: text("title").notNull(),
  text: text("text").notNull(),
  position,
  active,
  ...timestamps,
});

export const testimonials = pgTable("testimonials", {
  id,
  quote: text("quote").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  position,
  active,
  ...timestamps,
});

export const jobs = pgTable(
  "jobs",
  {
    id,
    role: text("role").notNull(),
    org: text("org").notNull(),
    /* free text, e.g. "2022 → now" */
    years: text("years").notNull(),
    line: text("line").notNull(),
    logoSrc: text("logo_src").notNull(),
    /* the size shown; next/image serves 1x and 2x from it */
    logoWidth: integer("logo_width").notNull(),
    logoHeight: integer("logo_height").notNull(),
    /* bar on the timeline, in years; spanTo is exclusive */
    spanFrom: integer("span_from").notNull(),
    spanTo: integer("span_to").notNull(),
    position,
    active,
    ...timestamps,
  },
  (t) => [check("jobs_span_order", sql`${t.spanTo} > ${t.spanFrom}`)],
);

export const tools = pgTable("tools", {
  id,
  /* heading the tool sits under, e.g. "build"; groups follow the tool order */
  section: text("section").notNull(),
  name: text("name").notNull().unique(),
  /* icon colour on hover, light and dark mode */
  brand: text("brand").notNull(),
  brandDark: text("brand_dark").notNull(),
  viewBox: text("view_box").notNull(),
  /* SVG path data */
  paths: text("paths").array().notNull(),
  position,
  active,
  ...timestamps,
});
