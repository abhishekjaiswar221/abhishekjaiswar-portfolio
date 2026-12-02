/* Saves enquiries into a throwaway Postgres, and checks what the form accepts */
import { contactMessages } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CONTACT_LIMITS, readContact, validateContact } from "./contact";
import { IN_TOTAL, PER_ADDRESS, saveEnquiry } from "./enquiries";

let test: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  test = await createTestDb();
});
beforeEach(async () => {
  await test.db.delete(contactMessages);
});
afterAll(() => test.close());

const enquiry = (n = 1, email = "asha@example.com") => ({
  name: "Asha",
  email,
  project: `A booking tool, idea ${n}`,
});

const rows = () => test.db.select().from(contactMessages);

describe("saveEnquiry", () => {
  it("stores the message, unread", async () => {
    expect(await saveEnquiry(test.db, enquiry())).toBe("saved");
    expect(await rows()).toMatchObject([{ ...enquiry(), readAt: null }]);
  });

  it("keeps one copy of a message sent twice", async () => {
    await saveEnquiry(test.db, enquiry());
    expect(await saveEnquiry(test.db, enquiry())).toBe("repeat");
    expect(await rows()).toHaveLength(1);
  });

  it("limits one address, whatever its capitals, until the hour passes", async () => {
    const start = new Date("2026-01-01T10:00:00Z");
    for (let n = 0; n < PER_ADDRESS; n++) {
      await saveEnquiry(test.db, enquiry(n), start);
    }
    const next = enquiry(99, "ASHA@example.com");
    expect(await saveEnquiry(test.db, next, start)).toBe("limited");
    const later = new Date("2026-01-01T11:00:01Z");
    expect(await saveEnquiry(test.db, next, later)).toBe("saved");
  });

  it("limits everyone together", async () => {
    for (let n = 0; n < IN_TOTAL; n++) {
      await saveEnquiry(test.db, enquiry(n, `p${n}@example.com`));
    }
    const next = enquiry(1, "new@example.com");
    expect(await saveEnquiry(test.db, next)).toBe("limited");
  });
});

describe("reading the form", () => {
  it("trims text and treats anything else as empty", () => {
    const data = new FormData();
    data.set("name", "  Asha\0 ");
    data.set("email", new Blob(["x"]));
    expect(readContact(data)).toEqual({ name: "Asha", email: "", project: "" });
  });

  it("refuses text past the limit", () => {
    const long = { ...enquiry(), name: "a".repeat(CONTACT_LIMITS.name + 1) };
    expect(validateContact(long).name).toMatch(/under 100/);
  });
});
