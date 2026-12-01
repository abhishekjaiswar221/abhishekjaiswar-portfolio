import { describe, expect, test } from "vitest";
import { noteSchema } from "../src";

const typed = {
  slug: "my-first-note",
  date: "2026-10-01",
  title: "A note",
  summary: "About something.",
  category: "process",
  minutes: "4",
  status: "draft",
  body: "",
  cta: "",
};

const accepts = (changes: Partial<typeof typed>) =>
  noteSchema.safeParse({ ...typed, ...changes }).success;

describe("a note", () => {
  test("may be listed before it is written", () => {
    expect(noteSchema.parse(typed)).toMatchObject({ body: null, cta: null });
    expect(noteSchema.parse({ ...typed, body: " \n\n " }).body).toBeNull();
  });

  test("keeps the Markdown as written, less trailing space", () => {
    const body = "    indented code\n\nText.  \n\n";

    expect(noteSchema.parse({ ...typed, body }).body).toBe(
      "    indented code\n\nText.",
    );
  });

  test("has an address the site can use", () => {
    for (const slug of ["", "My Note", "-a", "a--b", "a/b", "é"]) {
      expect(accepts({ slug })).toBe(false);
    }
  });

  test("takes only WebP images", () => {
    expect(accepts({ body: "![a](/img/a.webp)" })).toBe(true);
    expect(
      accepts({ body: '![a](https://cdn.example.com/a.webp "Caption")' }),
    ).toBe(true);
    for (const body of [
      "![a](/img/a.png)",
      "![](a.webp)",
      "Text ![a](<http://example.com/a.webp>) text",
      "```\ncode\n```\n![a](/img/a.jpg)",
    ]) {
      expect(accepts({ body }), body).toBe(false);
    }
  });

  test("leaves Markdown shown as code alone", () => {
    for (const body of [
      "```md\n![a](a.png)\n```",
      "~~~\n![a](a.png)\n~~~\ntext",
      "```\nnever closed\n![a](a.png)",
      "Write `![a](a.png)` to add one.",
    ]) {
      expect(accepts({ body }), body).toBe(true);
    }
  });

  test("names the image that is wrong", () => {
    const result = noteSchema.safeParse({
      ...typed,
      body: "![a](/img/a.webp) ![b](/img/b.png)",
    });

    expect(result.error?.issues[0]?.message).toContain('"/img/b.png"');
  });
});
