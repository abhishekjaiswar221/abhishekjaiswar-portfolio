import { describe, expect, test } from "vitest";
import { heroSchema, runWeekSchema, timelineAxisSchema } from "../src";

const hero = (ticket: string) =>
  heroSchema.safeParse({ status: "open", lede: "Hello.", ticket });

describe("the hero ticket", () => {
  test("is read one item to a line", () => {
    const result = hero("watching | Frieren\n this week|21 km | run \n\n");

    expect(result.data?.ticket).toEqual([
      { label: "watching", value: "Frieren" },
      { label: "this week", value: "21 km", after: "run" },
    ]);
  });

  test("keeps a line off the links page when it says home only", () => {
    const result = hero(
      "this week | 21 km | run | Home only\na | b | | home only",
    );

    expect(result.data?.ticket).toEqual([
      { label: "this week", value: "21 km", after: "run", homeOnly: true },
      { label: "a", value: "b", homeOnly: true },
    ]);
  });

  test("names the line that is wrong", () => {
    for (const line of [
      "watching",
      "| Frieren",
      "a | b | c | d",
      "a | b | | home only | e",
    ]) {
      const issue = hero(`ok | fine\n${line}`).error?.issues[0];

      expect(issue?.path[0]).toBe("ticket");
      expect(issue?.message).toContain(`“${line}”`);
    }
  });

  test("needs a line, and a different label on each", () => {
    expect(hero("").success).toBe(false);
    expect(hero("a | one\na | two").error?.issues[0]?.message).toBe(
      "Give each line its own label.",
    );
  });
});

describe("the running week", () => {
  const week = {
    monday: "5",
    tuesday: "0",
    wednesday: "6.5",
    thursday: "0",
    friday: "3",
    saturday: "0",
    sunday: "7",
    pace: "5:42 /km",
  };

  test("is stored Monday first", () => {
    expect(runWeekSchema.parse(week)).toEqual({
      km: [5, 0, 6.5, 0, 3, 0, 7],
      pace: "5:42 /km",
    });
  });

  test("points at the day that is wrong", () => {
    const result = runWeekSchema.safeParse({ ...week, friday: "-1" });

    expect(result.error?.issues[0]?.path).toEqual(["friday"]);
  });
});

describe("the timeline axis", () => {
  const axis = { from: "2019", to: "2026", labels: "2019, 2023, now" };

  test("runs forwards", () => {
    expect(timelineAxisSchema.parse(axis)).toEqual({
      from: 2019,
      to: 2026,
      labels: ["2019", "2023", "now"],
    });
    const result = timelineAxisSchema.safeParse({ ...axis, to: "2019" });
    expect(result.error?.issues[0]?.path).toEqual(["to"]);
  });

  test("has at least two labels, each once", () => {
    for (const labels of ["now", "2019, 2019"]) {
      expect(timelineAxisSchema.safeParse({ ...axis, labels }).success).toBe(
        false,
      );
    }
  });
});
