import { describe, expect, test } from "vitest";
import { linkSchema, pinSchema, socialSchema } from "../src";

const problems = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => String(issue.path[0])) ?? [];

describe("a globe pin", () => {
  const typed = {
    name: "Bali",
    year: "2024",
    lat: "-8.41",
    lon: "115.19",
    photo: "/img/photo.webp",
    note: "A run.",
  };

  test("stores coordinates as numbers", () => {
    expect(pinSchema.parse(typed)).toMatchObject({
      year: 2024,
      lat: -8.41,
      lon: 115.19,
    });
  });

  test("keeps coordinates on the globe", () => {
    const result = pinSchema.safeParse({ ...typed, lat: "91", lon: "-181" });

    expect(problems(result)).toEqual(["lat", "lon"]);
  });
});

describe("links", () => {
  test("a social link leads off the site", () => {
    expect(
      problems(socialSchema.safeParse({ label: "X", href: "/x" })),
    ).toEqual(["href"]);
  });

  test("a links page row may lead anywhere safe", () => {
    const row = { title: "contact", sub: "say hello" };

    expect(linkSchema.safeParse({ ...row, href: "/#contact" }).success).toBe(
      true,
    );
    expect(
      problems(linkSchema.safeParse({ ...row, href: "javascript:alert(1)" })),
    ).toEqual(["href"]);
  });
});
