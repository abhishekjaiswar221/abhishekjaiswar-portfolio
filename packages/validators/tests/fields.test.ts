import { describe, expect, test } from "vitest";
import {
  checkbox,
  commaList,
  day,
  decimal,
  email,
  hexColour,
  lines,
  optionalHttpsUrl,
  optionalText,
  optionalWholeNumber,
  siteHref,
  testimonialSchema,
  text,
  webpImage,
  wholeNumber,
} from "../src";

const accepts =
  (schema: { safeParse(v: unknown): { success: boolean } }) =>
  (value: unknown) =>
    schema.safeParse(value).success;

describe("text", () => {
  test("trims, and rejects blank or missing input", () => {
    expect(text().parse("  hello ")).toBe("hello");
    expect(accepts(text())("   ")).toBe(false);
    expect(accepts(text())(undefined)).toBe(false);
    expect(accepts(text(3))("four")).toBe(false);
  });

  test("stores an empty optional field as null", () => {
    expect(optionalText().parse("  ")).toBeNull();
    expect(optionalText().parse(undefined)).toBeNull();
    expect(optionalText().parse(" a ")).toBe("a");
  });
});

describe("numbers", () => {
  test("reads whole numbers inside the range only", () => {
    expect(wholeNumber(0, 10).parse(" 7 ")).toBe(7);
    for (const bad of ["", "1.5", "seven", "11", "-1", "1e1"]) {
      expect(accepts(wholeNumber(0, 10))(bad)).toBe(false);
    }
  });

  test("keeps empty apart from zero", () => {
    expect(optionalWholeNumber(0, 10).parse("")).toBeNull();
    expect(optionalWholeNumber(0, 10).parse("0")).toBe(0);
    expect(accepts(optionalWholeNumber(0, 10))("x")).toBe(false);
  });

  test("says what to type when an optional number is wrong", () => {
    const message = (value: string) =>
      optionalWholeNumber(0, 10).safeParse(value).error?.issues[0]?.message;

    expect(message("lots")).toBe("Enter a whole number.");
    expect(message("11")).toBe("Use 10 or less.");
    expect(wholeNumber(0, 10).safeParse("").error?.issues[0]?.message).toBe(
      "Fill this in.",
    );
  });

  test("reads decimals", () => {
    expect(decimal(-180, 180).parse("-73.78")).toBe(-73.78);
    expect(accepts(decimal(-90, 90))("90.1")).toBe(false);
    expect(accepts(decimal(-90, 90))("")).toBe(false);
  });
});

describe("dates, boxes and lists", () => {
  test("accepts real dates only", () => {
    expect(day().parse("2026-02-28")).toBe("2026-02-28");
    expect(accepts(day())("2026-02-30")).toBe(false);
    expect(accepts(day())("")).toBe(false);
  });

  test("reads a checkbox", () => {
    expect(checkbox().parse("on")).toBe(true);
    expect(checkbox().parse(undefined)).toBe(false);
    expect(checkbox().parse("")).toBe(false);
  });

  test("splits lists and drops blanks", () => {
    expect(commaList().parse(" next.js, node ,, postgres\n")).toEqual([
      "next.js",
      "node",
      "postgres",
    ]);
    expect(accepts(commaList({ min: 1 }))(" , ")).toBe(false);
    expect(lines(text(80)).parse("M0 0, 1 1z\r\nM2 2\n\n")).toEqual([
      "M0 0, 1 1z",
      "M2 2",
    ]);
  });
});

describe("addresses", () => {
  test("allows only https links", () => {
    expect(optionalHttpsUrl().parse("")).toBeNull();
    expect(accepts(optionalHttpsUrl())("https://example.com/a")).toBe(true);
    for (const bad of [
      "http://example.com",
      "javascript:alert(1)",
      "example.com",
      "https://",
      "https://exa mple.com",
    ]) {
      expect(accepts(optionalHttpsUrl())(bad)).toBe(false);
    }
  });

  test("allows site routes that stay on this site", () => {
    for (const good of ["/", "/#contact", "/notes", "https://github.com/x"]) {
      expect(accepts(siteHref())(good)).toBe(true);
    }
    const backslashed = String.raw`/\evil.com`;
    for (const bad of ["//evil.com", backslashed, "notes", "data:text/html"]) {
      expect(accepts(siteHref())(bad)).toBe(false);
    }
  });

  test("keeps images to WebP", () => {
    expect(accepts(webpImage())("/img/a.webp")).toBe(true);
    expect(accepts(webpImage())("https://cdn.example.com/a.webp?v=2")).toBe(
      true,
    );
    expect(accepts(webpImage())("/img/a.png")).toBe(false);
    expect(accepts(webpImage())("//cdn.example.com/a.webp")).toBe(false);
  });

  test("checks colours and email addresses", () => {
    expect(accepts(hexColour())("#3178C6")).toBe(true);
    expect(accepts(hexColour())("#FFF")).toBe(false);
    expect(accepts(email())(" a@b.co ")).toBe(true);
    expect(accepts(email())("a@b")).toBe(false);
  });
});

test("explains what is wrong, field by field", () => {
  const result = testimonialSchema.safeParse({ quote: " ", name: "A" });

  expect(result.success).toBe(false);
  expect(result.error?.issues.map((i) => [i.path[0], i.message])).toEqual([
    ["quote", "Fill this in."],
    ["role", "Fill this in."],
  ]);
});
