/* Maps the typed content in src/content onto the database tables. This is how
   the content moves to the database; after that the admin owns it. */
import { readFileSync } from "node:fs";
import * as table from "@repo/db/schema";
import type { Database } from "@repo/db";
import { insertIfEmpty } from "@repo/db/seed";
import { jobs, timelineAxis } from "../src/content/experience";
import { heroLede, heroStatus, heroTicket } from "../src/content/home";
import { linkRows, linksBio } from "../src/content/links";
import { notes } from "../src/content/notes";
import { listening, photos, runWeek, watching } from "../src/content/offscreen";
import { pins } from "../src/content/pins";
import { products } from "../src/content/products";
import { projects } from "../src/content/projects";
import { repos } from "../src/content/repos";
import { services, steps } from "../src/content/services";
import { contactEmail, footerLine, socials } from "../src/content/site";
import { stack } from "../src/content/stack";
import { testimonials } from "../src/content/testimonials";

/* the notes that have a body, as Markdown next to this script */
const writtenNotes: Partial<Record<string, { cta: string }>> = {
  "what-i-ask-founders": {
    cta: "Building something and want these questions asked properly?",
  },
};

const readBody = (slug: string) =>
  readFileSync(new URL(`./notes/${slug}.md`, import.meta.url), "utf8")
    .replace(/\r\n/g, "\n")
    .trim();

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/* "Oct 2026" → "2026-10-01" */
function monthToDate(label: string) {
  const [month = "", year = ""] = label.split(" ");
  const index = MONTHS.indexOf(month);
  if (index === -1 || !/^\d{4}$/.test(year))
    throw new Error(`Not a "Mon YYYY" date: ${label}`);
  return `${year}-${String(index + 1).padStart(2, "0")}-01`;
}

/* keeps the order of the list it came from */
const ordered = <T>(list: T[]) =>
  list.map((item, position) => ({ ...item, position }));

/* Fills every empty table and reports how many rows each one received */
export async function seedContent(db: Database) {
  return {
    projects: await insertIfEmpty(
      db,
      table.projects,
      projects.map((p) => ({
        no: p.no,
        date: monthToDate(p.date),
        title: p.title,
        status: p.status,
        outcomeValue: p.outcome.value,
        outcomeSuffix: p.outcome.suffix,
        outcomeText: p.outcome.text,
        stack: p.stack,
        shot: p.shot,
        siteUrl: p.site,
        codeUrl: p.code,
      })),
    ),
    repos: await insertIfEmpty(
      db,
      table.repos,
      repos.map(({ updated, code, ...repo }) => ({
        ...repo,
        pushedOn: updated,
        codeUrl: code,
      })),
    ),
    products: await insertIfEmpty(db, table.products, ordered(products)),
    services: await insertIfEmpty(db, table.services, ordered(services)),
    processSteps: await insertIfEmpty(db, table.processSteps, ordered(steps)),
    testimonials: await insertIfEmpty(
      db,
      table.testimonials,
      ordered(testimonials),
    ),
    jobs: await insertIfEmpty(
      db,
      table.jobs,
      ordered(jobs).map(({ logo, span, ...job }) => ({
        ...job,
        logoSrc: logo.src,
        logoWidth: logo.width,
        logoHeight: logo.height,
        spanFrom: span.from,
        spanTo: span.to,
      })),
    ),
    tools: await insertIfEmpty(
      db,
      table.tools,
      ordered(
        stack.flatMap((group) =>
          group.tools.map((tool) => ({ ...tool, section: group.label })),
        ),
      ),
    ),
    photos: await insertIfEmpty(db, table.photos, ordered(photos)),
    watching: await insertIfEmpty(db, table.watching, ordered(watching)),
    pins: await insertIfEmpty(db, table.pins, ordered(pins)),
    notes: await insertIfEmpty(
      db,
      table.notes,
      notes.map((note) => {
        const written = writtenNotes[note.slug];
        return {
          ...note,
          /* every note in the list is already public on the site */
          status: "published" as const,
          body: written ? readBody(note.slug) : null,
          cta: written?.cta ?? null,
        };
      }),
    ),
    socials: await insertIfEmpty(db, table.socials, ordered(socials)),
    links: await insertIfEmpty(db, table.links, ordered(linkRows)),
    /* one row per key, so a key added later is still filled in */
    settings: (
      await db
        .insert(table.settings)
        .values([
          {
            key: "hero",
            value: { status: heroStatus, lede: heroLede, ticket: heroTicket },
          },
          { key: "site", value: { footerLine, contactEmail, linksBio } },
          { key: "listening", value: listening },
          { key: "runWeek", value: runWeek },
          { key: "timelineAxis", value: timelineAxis },
        ])
        .onConflictDoNothing()
        .returning()
    ).length,
  };
}
