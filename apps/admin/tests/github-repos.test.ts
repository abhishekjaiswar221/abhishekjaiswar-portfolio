/* The GitHub list under Repos: reading it, and switching a repo off and on */
import type { GithubSettings } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { setRepoShown } from "../src/lib/content/actions";
import { KEPT_MS, listGithubRepos } from "../src/lib/content/github-repos";
import { getSetting } from "../src/lib/content/store";

const mocks = vi.hoisted(() => ({ signedIn: true, db: undefined as unknown }));

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), refresh: vi.fn() }));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));
vi.mock("@/lib/auth/dal", () => ({
  requireAdmin: async () => {
    if (!mocks.signedIn) throw new Error("redirect /sign-in");
  },
}));

const repo = (name: string, more: object = {}) => ({
  name,
  description: null,
  language: "TypeScript",
  pushed_at: "2026-11-02T10:00:00Z",
  archived: false,
  fork: false,
  private: false,
  html_url: `https://github.com/octocat/${name}`,
  ...more,
});

const answering = (body: unknown, status = 200) =>
  vi.fn(async () => Response.json(body, { status }));

describe("reading GitHub", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;

  beforeEach(async () => {
    testDb = await createTestDb();
  });

  afterEach(async () => {
    await testDb.close();
  });

  test("lists what the site would list", async () => {
    const send = answering([
      repo("shop"),
      repo("copy", { fork: true }),
      repo("secret", { private: true }),
      repo("empty", { pushed_at: null }),
      repo("Reader"),
    ]);

    const listing = await listGithubRepos(testDb.db, "reader", { send });

    expect(listing.repos).toMatchObject([
      { name: "shop", updated: "2026-11-02" },
    ]);
  });

  test("asks again only once the stored list is old, or when told to", async () => {
    const send = answering([repo("shop")]);
    const read = (now: number, fresh = false) =>
      listGithubRepos(testDb.db, "reader", { send, now, fresh });

    await read(0);
    await read(KEPT_MS - 1);
    expect(send).toHaveBeenCalledTimes(1);

    await read(KEPT_MS);
    expect(send).toHaveBeenCalledTimes(2);

    await read(KEPT_MS + 1, true);
    expect(send).toHaveBeenCalledTimes(3);
  });

  test("does not show one account's list for another", async () => {
    await listGithubRepos(testDb.db, "reader", {
      send: answering([repo("shop")]),
    });

    const listing = await listGithubRepos(testDb.db, "other", {
      send: answering([repo("blog")]),
    });

    expect(listing.repos).toMatchObject([{ name: "blog" }]);
  });

  test.each([
    ["the limit is used up", 403, /hourly limit/],
    ["GitHub fails", 500, /couldn't be read/],
  ])(
    "says so when %s, keeping the list from before",
    async (_, status, said) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const failing = { send: answering({}, status), fresh: true };

      const none = await listGithubRepos(testDb.db, "reader", failing);
      expect(none.problem).toMatch(said);
      expect(none.repos).toBeUndefined();

      await listGithubRepos(testDb.db, "reader", {
        send: answering([repo("shop")]),
      });
      const before = await listGithubRepos(testDb.db, "reader", failing);
      expect(before.problem).toMatch(said);
      expect(before.repos).toMatchObject([{ name: "shop" }]);
    },
  );
});

describe("switching a repo", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;
  const hidden = async () =>
    ((await getSetting(testDb.db, "github"))!.value as GithubSettings).hidden;

  beforeEach(async () => {
    testDb = await createTestDb();
    mocks.db = testDb.db;
    mocks.signedIn = true;
  });

  afterEach(async () => {
    await testDb.close();
  });

  test("off leaves its name out once, and on takes it back", async () => {
    await setRepoShown("Old-Course", false);
    await setRepoShown("old-course", false);
    await setRepoShown("scratch.js", false);
    expect(await hidden()).toEqual(["old-course", "scratch.js"]);

    await setRepoShown("OLD-COURSE", true);
    expect(await hidden()).toEqual(["scratch.js"]);
  });

  test.each(["", "a b", "a,b", 5])("refuses the name %j", async (name) => {
    await expect(setRepoShown(name, false)).rejects.toThrow("not a repo");
  });

  test("is refused to a visitor who is not signed in", async () => {
    mocks.signedIn = false;

    await expect(setRepoShown("shop", false)).rejects.toThrow("sign-in");
  });
});
