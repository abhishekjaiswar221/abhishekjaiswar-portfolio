import { describe, expect, it } from "vitest";
import { matches } from "@/lib/content/filter";

describe("matches", () => {
  const text = "Asha Rao asha@example.com A booking tool for clinics";

  it("keeps everything when nothing is typed", () => {
    expect(matches(text, "")).toBe(true);
    expect(matches(text, "   ")).toBe(true);
  });

  it("finds words in any order and any case", () => {
    expect(matches(text, "CLINICS asha")).toBe(true);
    expect(matches(text, "book")).toBe(true);
  });

  it("needs every word", () => {
    expect(matches(text, "asha dentist")).toBe(false);
  });
});
