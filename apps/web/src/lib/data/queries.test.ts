/* Seeds a throwaway Postgres with the first-time content and checks the pages
   get that content back, in the order they show it. */
import * as table from "@repo/db/schema";
import { notes as notesTable, settings } from "@repo/db/schema";
import { createTestDb } from "@repo/db/testing";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { jobs, timelineAxis } from "../../../scripts/content/experience";
import { heroTicket } from "../../../scripts/content/home";
import { linkRows } from "../../../scripts/content/links";
import { notes } from "../../../scripts/content/notes";
import { photos, runWeek, watching } from "../../../scripts/content/offscreen";
import { pins } from "../../../scripts/content/pins";
import { products } from "../../../scripts/content/products";
import { projects } from "../../../scripts/content/projects";
import { repos } from "../../../scripts/content/repos";
import { services, steps } from "../../../scripts/content/services";
import { socials } from "../../../scripts/content/site";
import { stack } from "../../../scripts/content/stack";
import { testimonials } from "../../../scripts/content/testimonials";
import { seedContent } from "../../../scripts/seed-content";
import { EMPTY_SETTINGS } from "./empty";
import * as query from "./queries";

let test: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  test = await createTestDb();
  await seedContent(test.db);
});

afterAll(() => test.close());

const newestFirst = [...notes].sort((a, b) => b.date.localeCompare(a.date));

describe("queries", () => {
  it("leaves out whatever has been switched off", async () => {
    const own = await createTestDb();
    await seedContent(own.db);
    const lists = [
      [table.socials, query.listSocials],
      [table.links, query.listLinkRows],
      [table.projects, query.listProjects],
      [table.repos, query.listRepos],
      [table.products, query.listProducts],
      [table.services, query.listServices],
      [table.processSteps, query.listSteps],
      [table.testimonials, query.listTestimonials],
      [table.jobs, query.listJobs],
      [table.tools, query.listStack],
      [table.photos, query.listPhotos],
      [table.watching, query.listWatching],
      [table.pins, query.listPins],
    ] as const;
    for (const [t, list] of lists) {
      expect(await list(own.db)).not.toHaveLength(0);
      await own.db.update(t).set({ active: false });
      expect(await list(own.db)).toEqual([]);
    }
    await own.close();
  });

  it("reads a hidden card as empty and keeps what was saved", async () => {
    const own = await createTestDb();
    await seedContent(own.db);
    const before = await query.readSettings(own.db);
    expect(before.sections.running).toBe(true);
    expect(before.listening.track).not.toBe("");

    await own.db.insert(settings).values({
      key: "sections",
      value: {
        offscreen: true,
        running: false,
        listening: false,
        globe: true,
      },
    });
    const after = await query.readSettings(own.db);
    expect(after.runWeek).toEqual(EMPTY_SETTINGS.runWeek);
    expect(after.listening).toEqual(EMPTY_SETTINGS.listening);
    expect(after.hero).toEqual(before.hero);
    const saved = await own.db.select().from(settings);
    expect(saved.find((row) => row.key === "listening")?.value).toEqual(
      before.listening,
    );
    await own.close();
  });

  it("dates each main page by its own content", async () => {
    const changed = await query.lastChanges(test.db);
    for (const path of ["/", "/projects", "/notes", "/links"] as const) {
      expect(changed[path]).toBeInstanceOf(Date);
    }
  });

  it("leaves the admin's copy of GitHub's list out of the site", async () => {
    const before = await query.lastChanges(test.db);
    await test.db.insert(settings).values({
      key: "githubRepos",
      value: { username: "octocat", readAt: "2099-01-01", repos: [] },
      updatedAt: new Date("2099-01-01"),
    });

    expect(await query.readSettings(test.db)).not.toHaveProperty("githubRepos");
    expect(await query.lastChanges(test.db)).toEqual(before);
    await test.db.delete(settings).where(eq(settings.key, "githubRepos"));
  });

  it("returns the ordered lists as they were written", async () => {
    const { db } = test;
    expect(await query.listSocials(db)).toEqual(socials);
    expect(await query.listLinkRows(db)).toEqual(linkRows);
    expect(await query.listProducts(db)).toEqual(products);
    expect(await query.listServices(db)).toEqual(services);
    expect(await query.listSteps(db)).toEqual(steps);
    expect(await query.listTestimonials(db)).toEqual(testimonials);
    expect(await query.listJobs(db)).toEqual(jobs);
    expect(await query.listStack(db)).toEqual(stack);
    expect(await query.listPhotos(db)).toEqual(photos);
    expect(await query.listWatching(db)).toEqual(watching);
    expect(await query.listPins(db)).toEqual(pins);
  });

  it("puts the highest project number first and prints its month", async () => {
    expect(await query.listProjects(test.db)).toEqual(
      [...projects].sort((a, b) => b.no - a.no),
    );
  });

  it("puts the latest push first", async () => {
    expect(await query.listRepos(test.db)).toEqual(
      [...repos]
        .sort((a, b) => b.updated.localeCompare(a.updated))
        .map((repo) => ({ ...repo, archived: repo.archived ?? false })),
    );
  });

  it("returns the settings by key", async () => {
    const read = await query.readSettings(test.db);
    expect(read.hero.ticket).toEqual(heroTicket);
    expect(read.runWeek).toEqual(runWeek);
    expect(read.timelineAxis).toEqual(timelineAxis);
  });

  it("lists notes newest first, with the body only on the note itself", async () => {
    expect(await query.listNotes(test.db)).toEqual(newestFirst);
    const note = await query.findNote(test.db, "what-i-ask-founders");
    expect(note?.body).toContain("## Who uses it on day one?");
    expect(note?.cta).toBeTruthy();
  });

  it("lists for the sitemap only published notes that are written", async () => {
    const rows = await test.db.select().from(notesTable);
    const expected = rows
      .filter((row) => row.status === "published" && row.body)
      .map((row) => row.slug);
    const written = await query.listWrittenNotes(test.db);
    expect(written.map((note) => note.slug).sort()).toEqual(expected.sort());
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(rows.length);
  });

  it("hides a draft from the list and from its own address", async () => {
    const slug = newestFirst[0]!.slug;
    await test.db
      .update(notesTable)
      .set({ status: "draft" })
      .where(eq(notesTable.slug, slug));
    const listed = await query.listNotes(test.db);
    expect(listed.map((note) => note.slug)).not.toContain(slug);
    expect(await query.findNote(test.db, slug)).toBeUndefined();
  });

  it("finds nothing for an address that does not exist", async () => {
    expect(await query.findNote(test.db, "no-such-note")).toBeUndefined();
  });

  /* last, because it empties a setting */
  it("reads a setting that is not there as empty", async () => {
    await test.db.delete(settings).where(eq(settings.key, "runWeek"));
    const read = await query.readSettings(test.db);
    expect(read.runWeek).toEqual(EMPTY_SETTINGS.runWeek);
    expect(read.hero.ticket).toEqual(heroTicket);
  });
});
