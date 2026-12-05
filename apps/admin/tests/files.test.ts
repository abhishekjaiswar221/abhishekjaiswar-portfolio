/* The cleanup against the real tables, with a stand-in bucket */
import { notes, photos, settings } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import type { StoredFile } from "@repo/storage";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { removeFiles } from "../src/lib/content/file-actions";
import { deleteUnused, surveyFiles } from "../src/lib/content/files";

const mocks = vi.hoisted(() => ({
  signedIn: true,
  db: undefined as unknown,
  storage: null as unknown,
  refresh: vi.fn(),
}));

vi.mock("next/cache", () => ({ refresh: mocks.refresh }));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));
vi.mock("@/lib/auth/dal", () => ({
  requireAdmin: async () => {
    if (!mocks.signedIn) throw new Error("redirect /sign-in");
  },
}));
vi.mock("@repo/storage", () => ({ storageFromEnv: () => mocks.storage }));

const NOW = new Date("2026-12-05T12:00:00Z").getTime();
const old = new Date("2026-11-01T10:00:00Z");
const file = (name: string, uploaded = old): StoredFile => ({
  name,
  size: 100,
  uploaded,
});

function bucket(files: StoredFile[], refuses: string[] = []) {
  const removed: string[] = [];
  return {
    removed,
    list: async () => files.filter((one) => !removed.includes(one.name)),
    remove: async (name: string) => {
      if (refuses.includes(name)) throw new Error("refused");
      removed.push(name);
    },
  };
}

let testDb: Awaited<ReturnType<typeof createTestDb>>;

beforeEach(async () => {
  testDb = await createTestDb();
  mocks.db = testDb.db;
  mocks.signedIn = true;
  vi.clearAllMocks();
  await testDb.db
    .insert(photos)
    .values({ src: "/media/beach.webp", alt: "A beach", caption: "Goa" });
  await testDb.db.insert(notes).values({
    slug: "draft",
    date: "2026-11-01",
    category: "Notes",
    minutes: 2,
    title: "A draft",
    summary: "Not published",
    body: "Before ![a chart](/media/chart.webp) after",
  });
  await testDb.db.insert(settings).values({
    key: "listening",
    value: { track: "A song", artist: "Someone", audio: "/media/track.mp3" },
  });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await testDb.close();
});

const stored = () => [
  file("beach.webp"),
  file("chart.webp"),
  file("track.mp3"),
  file("replaced.webp"),
  file("fresh.webp", new Date(NOW - 60_000)),
];

describe("surveying", () => {
  test("counts a file in a column, a draft's text or a setting as used", async () => {
    const found = await surveyFiles(bucket(stored()), testDb.db, NOW);
    expect(found).toMatchObject({ total: 5, used: 3, recent: 1 });
    expect(found.unused.map((one) => one.name)).toEqual(["replaced.webp"]);
  });

  test("gives no answer when the database cannot be read", async () => {
    await testDb.close();
    await expect(
      surveyFiles(bucket(stored()), testDb.db, NOW),
    ).rejects.toThrow();
    testDb = await createTestDb();
  });
});

describe("deleting", () => {
  test("leaves used and new files, whatever it is asked", async () => {
    const storage = bucket(stored());
    const result = await deleteUnused(
      storage,
      testDb.db,
      ["beach.webp", "fresh.webp", "replaced.webp", "unknown.webp"],
      NOW,
    );
    expect(storage.removed).toEqual(["replaced.webp"]);
    expect(result).toEqual({ deleted: 1, failed: 0, kept: 3 });
  });

  test("carries on past a file that will not go", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const storage = bucket([file("a.webp"), file("b.webp")], ["a.webp"]);
    const result = await deleteUnused(
      storage,
      testDb.db,
      ["a.webp", "b.webp"],
      NOW,
    );
    expect(storage.removed).toEqual(["b.webp"]);
    expect(result).toEqual({ deleted: 1, failed: 1, kept: 0 });
  });
});

describe("the action", () => {
  const asking = (...names: string[]) => {
    const data = new FormData();
    for (const name of names) data.append("file", name);
    return data;
  };

  test("refuses someone who is not signed in", async () => {
    const storage = bucket(stored());
    mocks.storage = storage;
    mocks.signedIn = false;
    await expect(removeFiles(asking("replaced.webp"))).rejects.toThrow(
      "sign-in",
    );
    expect(storage.removed).toEqual([]);
  });

  test("deletes and says what it did", async () => {
    mocks.storage = bucket(stored());
    expect(await removeFiles(asking("replaced.webp"))).toEqual({
      message: "Deleted 1 file.",
      problem: false,
    });
    expect(mocks.refresh).toHaveBeenCalled();
  });

  test("deletes nothing when the bucket cannot be listed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.storage = {
      list: async () => {
        throw new Error("down");
      },
    };
    expect(await removeFiles(asking("replaced.webp"))).toMatchObject({
      problem: true,
    });
  });
});
