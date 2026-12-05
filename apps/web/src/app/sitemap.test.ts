import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

vi.mock("@/lib/data", () => ({
  getLastChanges: async () => ({ "/": new Date("2026-11-03") }),
  getWrittenNotes: async () => [
    { slug: "a-note", updatedAt: new Date("2026-11-02") },
  ],
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("sitemap and robots", () => {
  it("list whole addresses once the site has one", async () => {
    vi.stubEnv("SITE_URL", "https://example.workers.dev");
    const entries = await sitemap();
    expect(entries.map((entry) => entry.url)).toEqual([
      "https://example.workers.dev/",
      "https://example.workers.dev/projects",
      "https://example.workers.dev/notes",
      "https://example.workers.dev/links",
      "https://example.workers.dev/notes/a-note",
    ]);
    expect(entries[0]?.lastModified).toEqual(new Date("2026-11-03"));
    expect(robots().sitemap).toBe("https://example.workers.dev/sitemap.xml");
  });

  it("leave addresses out until then", async () => {
    vi.stubEnv("SITE_URL", "");
    expect(await sitemap()).toEqual([]);
    expect(robots().sitemap).toBeUndefined();
  });
});
