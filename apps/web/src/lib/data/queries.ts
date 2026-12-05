/* Reads the content the public pages show, leaving out whatever has been
   switched off. Each takes the database, so tests can pass a throwaway one. */
import type { Database } from "@repo/db";
import * as table from "@repo/db/schema";
import { and, asc, desc, eq, ne } from "drizzle-orm";
import { formatMonth } from "../format";
import { EMPTY_SETTINGS } from "./empty";
import type {
  Job,
  LinkRow,
  Note,
  NoteWithBody,
  Photo,
  Pin,
  Product,
  Project,
  Repo,
  Service,
  Settings,
  Show,
  Social,
  Testimonial,
  ToolGroup,
} from "./types";

/* every value a person saves. The admin's stored copy of GitHub's repo list is
   not one, and storing it must not date the pages. */
const edited = (t: typeof table.settings) => ne(t.key, "githubRepos");

/* a value never saved reads as empty */
export async function readSettings(db: Database): Promise<Settings> {
  const rows = await db
    .select()
    .from(table.settings)
    .where(edited(table.settings));
  const saved = Object.fromEntries(
    rows.map((row) => [row.key, row.value]),
  ) as Partial<Settings>;
  const all: Settings = {
    ...EMPTY_SETTINGS,
    ...saved,
    /* so one saved before a newer switch existed still has it */
    github: { ...EMPTY_SETTINGS.github, ...saved.github },
    sections: { ...EMPTY_SETTINGS.sections, ...saved.sections },
    avatar: { ...EMPTY_SETTINGS.avatar, ...saved.avatar },
  };
  /* a hidden card reads as empty, so nothing on any page shows it */
  if (!all.sections.running) all.runWeek = EMPTY_SETTINGS.runWeek;
  if (!all.sections.listening) all.listening = EMPTY_SETTINGS.listening;
  return all;
}

export function listSocials(db: Database): Promise<Social[]> {
  const t = table.socials;
  return db
    .select({ label: t.label, href: t.href })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export async function listLinkRows(db: Database): Promise<LinkRow[]> {
  const t = table.links;
  const rows = await db
    .select({ title: t.title, sub: t.sub, href: t.href })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
  /* the admin accepts only a site path or an https address */
  return rows.map((row) => ({ ...row, href: row.href as LinkRow["href"] }));
}

export async function listProjects(db: Database): Promise<Project[]> {
  const rows = await db
    .select()
    .from(table.projects)
    .where(eq(table.projects.active, true))
    .orderBy(desc(table.projects.no));
  return rows.map((row) => ({
    no: row.no,
    date: formatMonth(row.date),
    title: row.title,
    status: row.status,
    outcome: {
      value: row.outcomeValue,
      suffix: row.outcomeSuffix,
      text: row.outcomeText,
    },
    stack: row.stack,
    shot: row.shot,
    site: row.siteUrl ?? undefined,
    code: row.codeUrl ?? undefined,
  }));
}

export async function listRepos(db: Database): Promise<Repo[]> {
  const rows = await db
    .select()
    .from(table.repos)
    .where(eq(table.repos.active, true))
    .orderBy(desc(table.repos.pushedOn), asc(table.repos.name));
  return rows.map((row) => ({
    name: row.name,
    description: row.description,
    kind: row.kind,
    topics: row.topics,
    language: row.language,
    stars: row.stars,
    updated: row.pushedOn,
    archived: row.archived,
    homepage: row.homepage ?? undefined,
    code: row.codeUrl ?? undefined,
  }));
}

export function listProducts(db: Database): Promise<Product[]> {
  const t = table.products;
  return db
    .select({ name: t.name, years: t.years, blurb: t.blurb, status: t.status })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export function listServices(db: Database): Promise<Service[]> {
  const t = table.services;
  return db
    .select({ title: t.title, text: t.text })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export function listSteps(db: Database): Promise<Service[]> {
  const t = table.processSteps;
  return db
    .select({ title: t.title, text: t.text })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export function listTestimonials(db: Database): Promise<Testimonial[]> {
  const t = table.testimonials;
  return db
    .select({ quote: t.quote, name: t.name, role: t.role })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export async function listJobs(db: Database): Promise<Job[]> {
  const rows = await db
    .select()
    .from(table.jobs)
    .where(eq(table.jobs.active, true))
    .orderBy(asc(table.jobs.position), asc(table.jobs.id));
  return rows.map((row) => ({
    role: row.role,
    org: row.org,
    years: row.years,
    line: row.line,
    logo: { src: row.logoSrc, width: row.logoWidth, height: row.logoHeight },
    span: { from: row.spanFrom, to: row.spanTo },
  }));
}

/* tools in order; each group sits where its first tool does */
export async function listStack(db: Database): Promise<ToolGroup[]> {
  const rows = await db
    .select()
    .from(table.tools)
    .where(eq(table.tools.active, true))
    .orderBy(asc(table.tools.position), asc(table.tools.id));
  const groups = new Map<string, ToolGroup>();
  for (const { section, name, brand, brandDark, viewBox, paths } of rows) {
    const group = groups.get(section) ?? { label: section, tools: [] };
    group.tools.push({ name, brand, brandDark, viewBox, paths });
    groups.set(section, group);
  }
  return [...groups.values()];
}

export function listPhotos(db: Database): Promise<Photo[]> {
  const t = table.photos;
  return db
    .select({ src: t.src, alt: t.alt, caption: t.caption })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export function listWatching(db: Database): Promise<Show[]> {
  const t = table.watching;
  return db
    .select({ title: t.title, note: t.note })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

export function listPins(db: Database): Promise<Pin[]> {
  const t = table.pins;
  return db
    .select({
      name: t.name,
      year: t.year,
      lat: t.lat,
      lon: t.lon,
      photo: t.photo,
      note: t.note,
    })
    .from(t)
    .where(eq(t.active, true))
    .orderBy(asc(t.position), asc(t.id));
}

const noteColumns = {
  slug: table.notes.slug,
  date: table.notes.date,
  title: table.notes.title,
  summary: table.notes.summary,
  category: table.notes.category,
  minutes: table.notes.minutes,
};

const published = eq(table.notes.status, "published");

/* newest first; drafts are only ever seen in the admin */
export function listNotes(db: Database): Promise<Note[]> {
  return db
    .select(noteColumns)
    .from(table.notes)
    .where(published)
    .orderBy(desc(table.notes.date), desc(table.notes.id));
}

/* the notes with a page worth finding: published, and written */
export function listWrittenNotes(db: Database) {
  const t = table.notes;
  return db
    .select({ slug: t.slug, updatedAt: t.updatedAt })
    .from(t)
    .where(and(published, ne(t.body, "")))
    .orderBy(desc(t.date), desc(t.id));
}

/* When the content of each main page was last saved, for the sitemap. A row
   that was deleted leaves no trace, and GitHub's changes aren't counted. */
export async function lastChanges(db: Database) {
  const newest = async (t: typeof table.socials) => {
    const [row] = await db
      .select({ at: t.updatedAt })
      .from(t)
      .orderBy(desc(t.updatedAt))
      .limit(1);
    return row?.at;
  };
  /* every content table has the same column; the type names two of them */
  const of = (t: object) => newest(t as typeof table.socials);
  const latest = (dates: (Date | undefined)[]) =>
    dates.reduce<Date | undefined>(
      (a, b) => (b && (!a || b > a) ? b : a),
      undefined,
    );
  const [written] = await db
    .select({ at: table.notes.updatedAt })
    .from(table.notes)
    .where(published)
    .orderBy(desc(table.notes.updatedAt))
    .limit(1);
  const [saved] = await db
    .select({ at: table.settings.updatedAt })
    .from(table.settings)
    .where(edited(table.settings))
    .orderBy(desc(table.settings.updatedAt))
    .limit(1);
  const settings = saved?.at;
  const [socials, links, repos, ...home] = await Promise.all(
    [
      table.socials,
      table.links,
      table.repos,
      table.projects,
      table.products,
      table.services,
      table.processSteps,
      table.testimonials,
      table.jobs,
      table.tools,
      table.photos,
      table.watching,
      table.pins,
    ].map(of),
  );
  return {
    "/": latest([settings, socials, written?.at, ...home]),
    "/projects": repos,
    "/notes": written?.at,
    "/links": latest([settings, socials, links]),
  };
}

export async function findNote(
  db: Database,
  slug: string,
): Promise<NoteWithBody | undefined> {
  const [note] = await db
    .select({ ...noteColumns, body: table.notes.body, cta: table.notes.cta })
    .from(table.notes)
    .where(and(eq(table.notes.slug, slug), published))
    .limit(1);
  return note;
}
