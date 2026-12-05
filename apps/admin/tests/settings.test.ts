/* Each setting against the real table, saved through its server action */
import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { saveSettings } from "../src/lib/content/actions";
import type { FormValues } from "../src/lib/content/fields";
import { settingForms } from "../src/lib/content/settings";
import { getSetting, listSettings } from "../src/lib/content/store";

const mocks = vi.hoisted(() => ({
  signedIn: true,
  db: undefined as unknown,
  revalidatePath: vi.fn(),
}));

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
  refresh: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));
vi.mock("@/lib/auth/dal", () => ({
  requireAdmin: async () => {
    if (!mocks.signedIn) throw new Error("redirect /sign-in");
  },
}));

/* each setting as a person would type it into its form */
const typed: Record<string, FormValues> = {
  hero: {
    status: "open for projects",
    lede: "I build for founders.",
    ticket: "watching | Frieren\nthis week | 21 km | run",
  },
  site: {
    footerLine: "kept in Pune",
    contactEmail: "hello@example.com",
    linksBio: "Everything in one place.",
  },
  avatar: { photo: "/media/portrait-abc123.webp", show: "initials" },
  listening: { track: "Aruarian Dance", artist: "Nujabes", audio: "" },
  running: {
    monday: "5",
    tuesday: "0",
    wednesday: "6.5",
    thursday: "0",
    friday: "3",
    saturday: "0",
    sunday: "7",
    pace: "5:42 /km",
  },
  github: {
    show: "on",
    username: "octocat",
    stats: "on",
    languages: "",
    graph: "on",
    commits: "on",
    commitCount: "4",
    repoList: "on",
    hidden: "old-course, scratch",
  },
  sections: { offscreen: "on", running: "", listening: "on", globe: "" },
  timeline: { from: "2019", to: "2026", labels: "2019, 2023, now" },
};

const form = (values: FormValues) => {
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

describe.each(settingForms)("$slug", (setting) => {
  const values = typed[setting.slug]!;

  test("asks for every value it saves", () => {
    expect(setting.fields.map((field) => field.name)).toEqual(
      Object.keys(values),
    );
  });

  test("saves what the form sends and fills the form with it again", async () => {
    const state = await saveSettings(setting.slug, {}, form(values));

    expect(state).toEqual({ notice: "Saved.", values });
    const row = (await getSetting(testDb.db, setting.key))!;
    expect(setting.toValues(row.value)).toEqual(values);
    expect(mocks.revalidatePath).toHaveBeenCalled();
  });
});

describe("saving a setting", () => {
  const track = async () =>
    (await getSetting(testDb.db, "listening"))?.value as { track: string };

  test("replaces the earlier value and notes when", async () => {
    await saveSettings("listening", {}, form(typed.listening!));
    const first = (await getSetting(testDb.db, "listening"))!;
    await new Promise((resolve) => setTimeout(resolve, 5));

    await saveSettings(
      "listening",
      {},
      form({ ...typed.listening!, track: "Feather" }),
    );

    expect(await listSettings(testDb.db)).toHaveLength(1);
    expect((await track()).track).toBe("Feather");
    const second = (await getSetting(testDb.db, "listening"))!;
    expect(second.updatedAt.getTime()).toBeGreaterThan(
      first.updatedAt.getTime(),
    );
  });

  test("keeps the stored value when the form is wrong", async () => {
    await saveSettings("listening", {}, form(typed.listening!));
    const wrong = { track: "", artist: "Nujabes", audio: "" };

    const state = await saveSettings("listening", {}, form(wrong));

    expect(state).toEqual({
      errors: { track: "Fill this in." },
      values: wrong,
    });
    expect((await track()).track).toBe("Aruarian Dance");
  });

  test("keeps the icon beside an uploaded profile picture", async () => {
    await saveSettings("avatar", {}, form(typed.avatar!));
    const uploaded = await getSetting(testDb.db, "avatar");
    expect(uploaded?.value).toHaveProperty(
      "icon",
      "/media/portrait-abc123.png",
    );
    expect(uploaded?.value).not.toHaveProperty("tabIcon");

    const newer = { photo: "/media/avatar-abc123.webp", show: "photo" };
    await saveSettings("avatar", {}, form(newer));
    const round = await getSetting(testDb.db, "avatar");
    expect(round?.value).toHaveProperty(
      "tabIcon",
      "/media/avatar-abc123-round.png",
    );

    const address = { photo: "/img/me.webp", show: "photo" };
    await saveSettings("avatar", {}, form(address));
    const given = await getSetting(testDb.db, "avatar");
    expect(given?.value).toEqual(address);
  });

  test("takes a removed picture out of the stored value", async () => {
    await saveSettings("avatar", {}, form(typed.avatar!));
    await saveSettings("avatar", {}, form({ photo: "", show: "photo" }));

    const row = await getSetting(testDb.db, "avatar");
    expect(row?.value).toEqual({ show: "photo" });
  });

  test("refuses a picture that is not WebP", async () => {
    const wrong = { photo: "/img/me.png", show: "photo" };

    const state = await saveSettings("avatar", {}, form(wrong));

    expect(state.errors).toHaveProperty("photo");
    expect(await listSettings(testDb.db)).toHaveLength(0);
  });

  test("is refused to a visitor who is not signed in", async () => {
    mocks.signedIn = false;

    await expect(
      saveSettings("listening", {}, form(typed.listening!)),
    ).rejects.toThrow("redirect /sign-in");
    expect(await listSettings(testDb.db)).toHaveLength(0);
  });

  test.each(["__proto__", "runWeek", ""])(
    "refuses the unknown setting %j",
    async (slug) => {
      await expect(saveSettings(slug, {}, form({}))).rejects.toThrow(
        "Unknown setting.",
      );
    },
  );
});
