/* Every kind of content against its real table: what the form sends can be
   saved, read back into the form and saved again unchanged. */
import { createTestDb } from "@repo/db/testing";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { toFormValues } from "../src/lib/content/form";
import { resources } from "../src/lib/content/resources";
import {
  brokenConstraint,
  createEntry,
  getEntry,
  listEntries,
  updateEntry,
} from "../src/lib/content/store";
import { samples } from "./samples";

let testDb: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

describe.each(resources)("$slug", (resource) => {
  const typed = samples[resource.slug]!;
  let id: number;

  test("saves what the form sends and fills the form with it again", async () => {
    id = await createEntry(testDb.db, resource, resource.schema.parse(typed));
    const row = (await getEntry(testDb.db, resource, id))!;

    expect(toFormValues(resource.fields, row)).toEqual(typed);
    expect(
      await updateEntry(
        testDb.db,
        resource,
        id,
        resource.schema.parse(toFormValues(resource.fields, row)),
      ),
    ).toBe(true);
  });

  test("lists the entry with a name", async () => {
    const rows = await listEntries(testDb.db, resource);

    expect(rows.map((row) => row.id)).toEqual([id]);
    expect(resource.summary(rows[0]!).title).toBeTruthy();
  });

  test.runIf(resource.taken)(
    "names the constraint a repeated value breaks",
    async () => {
      const again = createEntry(
        testDb.db,
        resource,
        resource.schema.parse(typed),
      );

      const error = await again.then(
        () => null,
        (problem: unknown) => problem,
      );
      const field = resource.taken?.[brokenConstraint(error) ?? ""];
      expect(resource.fields.map((f) => f.name)).toContain(field);
    },
  );
});
