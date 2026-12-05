/* A database with nothing in it, and one with no tables, must still give the
   pages something to render. */
import { createTestDb } from "@repo/db/testing";
import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EMPTY_SETTINGS, orEmpty } from "./empty";
import * as query from "./queries";

let test: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  test = await createTestDb();
});

afterAll(() => test.close());

describe("an empty database", () => {
  it("reads every setting as empty", async () => {
    expect(await query.readSettings(test.db)).toEqual(EMPTY_SETTINGS);
  });

  it("reads every list as empty", async () => {
    const { db } = test;
    const lists = [
      query.listSocials,
      query.listLinkRows,
      query.listProjects,
      query.listRepos,
      query.listProducts,
      query.listServices,
      query.listSteps,
      query.listTestimonials,
      query.listJobs,
      query.listStack,
      query.listPhotos,
      query.listWatching,
      query.listPins,
      query.listNotes,
      query.listWrittenNotes,
    ];
    for (const list of lists) expect(await list(db)).toEqual([]);
  });
});

describe("orEmpty", () => {
  it("passes on a failure that is not a missing table", async () => {
    const unreachable = () => Promise.reject(new Error("fetch failed"));
    await expect(orEmpty(unreachable, [])).rejects.toThrow("fetch failed");
  });

  /* last, because it drops a table */
  it("reads a missing table as empty", async () => {
    await test.db.execute(sql`drop table socials`);
    expect(await orEmpty(() => query.listSocials(test.db), [])).toEqual([]);
  });
});
