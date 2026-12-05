import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { parseId, readForm, toFormValues } from "../src/lib/content/form";
import { findResource, resources } from "../src/lib/content/resources";
import { testimonialsResource } from "../src/lib/content/resources/work";
import {
  countEntries,
  createEntry,
  deleteEntry,
  getEntry,
  listEntries,
  orderEntries,
  updateEntry,
} from "../src/lib/content/store";

const resource = testimonialsResource;
const entry = (name: string) => ({
  quote: `${name} said so`,
  name,
  role: "Founder",
});

let testDb: Awaited<ReturnType<typeof createTestDb>>;

beforeEach(async () => {
  testDb = await createTestDb();
});

afterEach(async () => {
  await testDb.close();
});

const add = async (...names: string[]) => {
  const ids: number[] = [];
  for (const name of names) {
    ids.push(await createEntry(testDb.db, resource, entry(name)));
  }
  return ids;
};

const order = async () =>
  (await listEntries(testDb.db, resource)).map((row) => row.name);

describe("a hand-ordered list", () => {
  test("puts each new entry at the end", async () => {
    await add("a", "b", "c");

    const rows = await listEntries(testDb.db, resource);
    expect(rows.map((row) => [row.name, row.position])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 2],
    ]);
  });

  test("takes a whole new order", async () => {
    const [a, b, c] = await add("a", "b", "c");

    expect(await orderEntries(testDb.db, resource, [c!, a!, b!])).toBe(true);
    expect(await order()).toEqual(["c", "a", "b"]);
  });

  test("refuses ids that are not exactly the list's own", async () => {
    const [a, b] = await add("a", "b");

    for (const ids of [[b!], [b!, b!], [b!, 999], [b!, a!, 999]]) {
      expect(await orderEntries(testDb.db, resource, ids)).toBe(false);
    }
    expect(await order()).toEqual(["a", "b"]);
  });

  test("repairs positions that are tied or have gaps", async () => {
    const [a, b, c] = await add("a", "b", "c");
    const { table } = resource;
    await testDb.db.update(table).set({ position: 5 } as object);

    expect(await orderEntries(testDb.db, resource, [b!, a!, c!])).toBe(true);
    const rows = await listEntries(testDb.db, resource);
    expect(rows.map((row) => [row.name, row.position])).toEqual([
      ["b", 0],
      ["a", 1],
      ["c", 2],
    ]);
  });

  test("does not count moving as editing", async () => {
    const [a, b] = await add("a", "b");
    const before = (await getEntry(testDb.db, resource, b!))!.updatedAt;
    await new Promise((done) => setTimeout(done, 5));

    await orderEntries(testDb.db, resource, [b!, a!]);

    expect((await getEntry(testDb.db, resource, b!))!.updatedAt).toEqual(
      before,
    );
  });
});

describe("editing", () => {
  test("changes an entry and keeps its place", async () => {
    const [a] = await add("a", "b");

    expect(await updateEntry(testDb.db, resource, a!, entry("z"))).toBe(true);
    expect(await order()).toEqual(["z", "b"]);
  });

  test("says so when the entry has gone", async () => {
    const [a] = await add("a");

    expect(await deleteEntry(testDb.db, resource, a!)).toBe(true);
    expect(await deleteEntry(testDb.db, resource, a!)).toBe(false);
    expect(await updateEntry(testDb.db, resource, a!, entry("z"))).toBe(false);
    expect(await getEntry(testDb.db, resource, a!)).toBeNull();
  });

  test("counts entries and finds the latest edit", async () => {
    expect(await countEntries(testDb.db, resource)).toEqual({
      total: 0,
      updatedAt: null,
    });
    await add("a", "b");

    const { total, updatedAt } = await countEntries(testDb.db, resource);
    expect(total).toBe(2);
    expect(updatedAt).toBeInstanceOf(Date);
  });
});

describe("forms", () => {
  test.each(resources)(
    "$slug asks for exactly what its schema reads",
    (one) => {
      const schema = one.schema as unknown as { shape: object };

      expect(one.fields.map((field) => field.name).sort()).toEqual(
        Object.keys(schema.shape).sort(),
      );
    },
  );

  test("reads only the fields it asked for", () => {
    const data = new FormData();
    data.set("quote", "one\r\ntwo");
    data.set("position", "99");

    expect(readForm(resource.fields, data)).toEqual({
      quote: "one\ntwo",
      name: "",
      role: "",
    });
  });

  test("fills the form from a saved entry", async () => {
    const [a] = await add("a");
    const row = (await getEntry(testDb.db, resource, a!))!;

    expect(toFormValues(resource.fields, row)).toEqual(entry("a"));
  });

  test("accepts only plain row ids", () => {
    expect(parseId("12")).toBe(12);
    for (const bad of ["0", "-1", "1.5", "1e3", " 1", "9999999999", "x"]) {
      expect(parseId(bad)).toBeNull();
    }
  });

  test("knows only its own addresses", () => {
    expect(findResource("testimonials")).toBe(resource);
    expect(findResource("__proto__")).toBeNull();
    expect(findResource("constructor")).toBeNull();
  });
});
