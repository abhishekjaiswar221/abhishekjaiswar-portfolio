/* The server actions against a throwaway database, with Next and the sign-in
   check stood in for. */
import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  removeEntry,
  reorderEntries,
  saveEntry,
  setEntryActive,
} from "../src/lib/content/actions";
import { testimonialsResource } from "../src/lib/content/resources/work";
import { createEntry, listEntries } from "../src/lib/content/store";
import { samples } from "./samples";

const mocks = vi.hoisted(() => ({
  signedIn: true,
  db: undefined as unknown,
  revalidatePath: vi.fn(),
  refresh: vi.fn(),
  refreshSite: vi.fn(async () => true),
}));

/* like Next's redirect(), these stop the action by throwing */
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect ${url}`);
  },
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
  refresh: mocks.refresh,
}));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));
vi.mock("@/lib/site", () => ({ refreshSite: mocks.refreshSite }));
vi.mock("@/lib/auth/dal", () => ({
  requireAdmin: async () => {
    if (!mocks.signedIn) throw new Error("redirect /sign-in");
    return { name: "Owner", email: "owner@example.com" };
  },
}));

const resource = testimonialsResource;
const good = { quote: "Great work", name: "Asha", role: "Founder" };

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
};

let testDb: Awaited<ReturnType<typeof createTestDb>>;

beforeEach(async () => {
  testDb = await createTestDb();
  mocks.db = testDb.db;
  mocks.signedIn = true;
  vi.clearAllMocks();
});

afterEach(async () => {
  await testDb.close();
});

const rows = () => listEntries(testDb.db, resource);

describe("saving", () => {
  test("adds an entry and returns to the list", async () => {
    await expect(
      saveEntry("testimonials", null, {}, form(good)),
    ).rejects.toThrow(/redirect \/content\/testimonials\?saved=\d+/);

    expect(await rows()).toMatchObject([good]);
    expect(mocks.revalidatePath).toHaveBeenCalled();
  });

  test("changes an existing entry", async () => {
    const id = await createEntry(testDb.db, resource, good);

    await expect(
      saveEntry("testimonials", id, {}, form({ ...good, name: "Ravi" })),
    ).rejects.toThrow(`redirect /content/testimonials?saved=${id}`);

    expect(await rows()).toMatchObject([{ id, name: "Ravi" }]);
  });

  test("returns what was typed with the problems marked", async () => {
    const typed = { ...good, name: "  " };

    const state = await saveEntry("testimonials", null, {}, form(typed));

    expect(state).toEqual({
      errors: { name: "Fill this in." },
      values: typed,
    });
    expect(await rows()).toHaveLength(0);
  });

  test("ignores columns the form does not own", async () => {
    await expect(
      saveEntry(
        "testimonials",
        null,
        {},
        form({ ...good, id: "500", position: "9" }),
      ),
    ).rejects.toThrow("redirect");

    const [saved] = await rows();
    expect(saved!.id).not.toBe(500);
    expect(saved!.position).toBe(0);
  });

  test("marks the field whose value another entry already uses", async () => {
    const typed = samples.repos!;
    await expect(saveEntry("repos", null, {}, form(typed))).rejects.toThrow(
      "redirect",
    );

    const state = await saveEntry("repos", null, {}, form(typed));

    expect(state).toEqual({
      errors: { name: "Another entry already uses this." },
      values: typed,
    });
  });

  test("does not bring a deleted entry back", async () => {
    const state = await saveEntry("testimonials", 41, {}, form(good));

    expect(state.message).toMatch(/no longer exists/);
    expect(await rows()).toHaveLength(0);
  });
});

describe("deleting and ordering", () => {
  test("deletes the entry", async () => {
    const id = await createEntry(testDb.db, resource, good);

    await expect(removeEntry("testimonials", id)).rejects.toThrow(
      "redirect /content/testimonials?deleted=1",
    );
    expect(await rows()).toHaveLength(0);
  });

  test("saves the new order and refreshes the screen", async () => {
    const first = await createEntry(testDb.db, resource, good);
    const id = await createEntry(testDb.db, resource, {
      ...good,
      name: "Ravi",
    });

    expect(await reorderEntries("testimonials", [id, first])).toEqual({});

    expect((await rows()).map((row) => row.name)).toEqual(["Ravi", "Asha"]);
    expect(mocks.refresh).toHaveBeenCalled();
  });

  test("changes nothing for ids it cannot use", async () => {
    await createEntry(testDb.db, resource, good);

    for (const ids of [["sideways"], [], "1"]) {
      expect(await reorderEntries("testimonials", ids)).toHaveProperty(
        "problem",
      );
    }

    expect(mocks.refreshSite).not.toHaveBeenCalled();
  });
});

describe("the public site", () => {
  test("is told after a save, a move and a delete", async () => {
    await createEntry(testDb.db, resource, good);
    await expect(
      saveEntry("testimonials", null, {}, form({ ...good, name: "Ravi" })),
    ).rejects.toThrow("redirect");
    const [first, second] = await rows();
    await reorderEntries("testimonials", [
      second!.id as number,
      first!.id as number,
    ]);
    await expect(
      removeEntry("testimonials", second!.id as number),
    ).rejects.toThrow("redirect");

    expect(mocks.refreshSite).toHaveBeenCalledTimes(3);
  });

  test("that did not hear is mentioned, and the change is kept", async () => {
    mocks.refreshSite.mockResolvedValueOnce(false);
    await expect(
      saveEntry("testimonials", null, {}, form(good)),
    ).rejects.toThrow(/\?saved=\d+&site=stale$/);
    const [first] = await rows();
    const second = await createEntry(testDb.db, resource, {
      ...good,
      name: "Ravi",
    });

    mocks.refreshSite.mockResolvedValueOnce(false);
    expect(
      await reorderEntries("testimonials", [second, first!.id as number]),
    ).toEqual({ problem: expect.stringContaining("did not update") });

    mocks.refreshSite.mockResolvedValueOnce(false);
    await expect(
      removeEntry("testimonials", first!.id as number),
    ).rejects.toThrow("?deleted=1&site=stale");

    expect((await rows()).map((row) => row.name)).toEqual(["Ravi"]);
  });
});

describe("who may call them", () => {
  test("a visitor who is not signed in changes nothing", async () => {
    const first = await createEntry(testDb.db, resource, good);
    const second = await createEntry(testDb.db, resource, {
      ...good,
      name: "Ravi",
    });
    const before = await rows();
    mocks.signedIn = false;

    for (const call of [
      () => saveEntry("testimonials", null, {}, form(good)),
      () => saveEntry("testimonials", first, {}, form(good)),
      () => removeEntry("testimonials", first),
      () => reorderEntries("testimonials", [second, first]),
    ]) {
      await expect(call()).rejects.toThrow("redirect /sign-in");
    }
    expect(await rows()).toEqual(before);
  });

  test.each(["__proto__", "user", "session", ""])(
    "refuses the unknown kind %j",
    async (slug) => {
      await expect(saveEntry(slug, null, {}, form(good))).rejects.toThrow(
        "Unknown kind of content.",
      );
      await expect(removeEntry(slug, 1)).rejects.toThrow("Unknown kind");
    },
  );
});

describe("setEntryActive", () => {
  const added = async () => createEntry(testDb.db, resource, good);
  const isOn = async () => (await listEntries(testDb.db, resource))[0]!.active;

  test("switches an entry off and on, and tells the site", async () => {
    const id = await added();
    expect(await isOn()).toBe(true);

    expect(await setEntryActive(resource.slug, id, false)).toEqual({});
    expect(await isOn()).toBe(false);
    expect(mocks.refreshSite).toHaveBeenCalledTimes(1);

    await setEntryActive(resource.slug, id, true);
    expect(await isOn()).toBe(true);
  });

  test("keeps an entry off when its form is saved", async () => {
    const id = await added();
    await setEntryActive(resource.slug, id, false);

    await expect(saveEntry(resource.slug, id, {}, form(good))).rejects.toThrow(
      "redirect",
    );
    expect(await isOn()).toBe(false);
  });

  test("says when the entry has gone", async () => {
    const result = await setEntryActive(resource.slug, 999, false);
    expect(result.problem).toContain("no longer exists");
  });

  test("refuses notes, which are drafted and published instead", async () => {
    await expect(setEntryActive("notes", 1, false)).rejects.toThrow();
  });

  test("refuses anyone not signed in", async () => {
    const id = await added();
    mocks.signedIn = false;
    await expect(setEntryActive(resource.slug, id, false)).rejects.toThrow(
      "sign-in",
    );
    expect(await isOn()).toBe(true);
  });
});
