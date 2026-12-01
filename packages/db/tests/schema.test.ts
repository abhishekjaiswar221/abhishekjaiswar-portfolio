import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { contactMessages, notes, pins, settings } from "../src/schema";
import { createTestDb } from "../src/testing";

let test: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  test = await createTestDb();
});

afterAll(async () => {
  await test.close();
});

const note = {
  slug: "a-note",
  date: "2026-11-12",
  title: "A note",
  summary: "About something.",
  category: "process",
  minutes: 4,
};

/* Drizzle wraps the driver's error; the constraint name is on its cause */
const violation = (constraint: string) => ({
  cause: expect.objectContaining({ constraint }),
});

describe("migrated database", () => {
  it("starts a note as a draft with no body", async () => {
    const [row] = await test.db.insert(notes).values(note).returning();
    expect(row).toMatchObject({ status: "draft", body: null, cta: null });
    expect(row?.date).toBe("2026-11-12");
  });

  it("refuses a second note with the same slug", async () => {
    await expect(test.db.insert(notes).values(note)).rejects.toMatchObject(
      violation("notes_slug_unique"),
    );
  });

  it("refuses a slug that would not work in a URL", async () => {
    await expect(
      test.db.insert(notes).values({ ...note, slug: "Not A Slug" }),
    ).rejects.toMatchObject(violation("notes_slug_format"));
  });

  it("refuses a pin that is off the map", async () => {
    await expect(
      test.db.insert(pins).values({
        name: "Nowhere",
        year: 2026,
        lat: 120,
        lon: 0,
        photo: "/img/photo-placeholder.webp",
        note: "Not a place.",
      }),
    ).rejects.toMatchObject(violation("pins_lat_range"));
  });

  it("round-trips a setting", async () => {
    const value = { track: "Aruarian Dance", artist: "Nujabes" };
    await test.db.insert(settings).values({ key: "listening", value });
    const [row] = await test.db
      .select()
      .from(settings)
      .where(eq(settings.key, "listening"));
    expect(row?.value).toEqual(value);
  });

  it("stores a contact message as unread", async () => {
    const [row] = await test.db
      .insert(contactMessages)
      .values({ name: "A", email: "a@example.com", project: "A site." })
      .returning();
    expect(row?.readAt).toBeNull();
    expect(row?.createdAt).toBeInstanceOf(Date);
  });
});
