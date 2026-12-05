/* What search engines and AI assistants are told */
import { afterEach, describe, expect, it, vi } from "vitest";
import { llmsText } from "./llms";
import { canonical } from "./seo";
import { article, identity, projectList, work } from "./structured-data";

const site = new URL("https://example.workers.dev");
const socials = [
  { label: "GitHub", href: "https://github.com/someone" },
  { label: "X", href: "#" },
];
const note = {
  slug: "a-note",
  date: "2026-11-01",
  title: "A [bracketed] note",
  summary: "About\nsomething",
  category: "process",
  minutes: 3,
};
const project = {
  no: 1,
  date: "Oct 2026",
  title: "Queue",
  status: "live" as const,
  outcome: { value: 40, suffix: "%", text: "shorter waits" },
  stack: ["Next.js", "Postgres"],
  shot: "/media/queue.webp",
  site: "#",
};

const things = (data: ReturnType<typeof identity> | undefined) =>
  (data?.["@graph"] ?? []) as Record<string, unknown>[];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("canonical", () => {
  it("waits for the site to have an address", () => {
    vi.stubEnv("SITE_URL", "");
    expect(canonical("/notes")).toBeUndefined();
    vi.stubEnv("SITE_URL", site.href);
    expect(canonical("/notes")).toEqual({ canonical: "/notes" });
  });
});

describe("structured data", () => {
  it("names the person with the profiles that are real addresses", () => {
    const [person, website] = things(identity(site, socials));
    expect(person).toMatchObject({
      "@type": "Person",
      sameAs: ["https://github.com/someone"],
    });
    expect(website).toMatchObject({
      "@type": "WebSite",
      publisher: { "@id": person?.["@id"] },
    });
  });

  it("leaves dead links out of the work, and says nothing of an empty page", () => {
    expect(things(work(site, [], [project]))[0]?.url).toBeUndefined();
    expect(work(site, [], [])).toBeUndefined();
  });

  it("dates an article and gives its trail", () => {
    const [post, trail] = things(
      article(site, note, {
        image: "/img/og-card.webp",
        updatedAt: new Date("2026-11-05T00:00:00Z"),
      }),
    );
    expect(post).toMatchObject({
      "@type": "BlogPosting",
      datePublished: "2026-11-01",
      dateModified: "2026-11-05T00:00:00.000Z",
      url: "https://example.workers.dev/notes/a-note",
    });
    expect(trail?.itemListElement).toHaveLength(3);
  });

  it("lists repos with their code", () => {
    const [, list] = things(
      projectList(site, [
        {
          name: "tool",
          description: "",
          topics: [],
          language: "",
          stars: null,
          updated: "2026-11-01",
          code: "https://github.com/someone/tool",
        },
      ]),
    );
    expect(JSON.stringify(list)).toContain(
      '"codeRepository":"https://github.com/someone/tool"',
    );
  });
});

describe("llms.txt", () => {
  const empty = {
    lede: "",
    services: [],
    steps: [],
    projects: [],
    products: [],
    jobs: [],
    notes: [],
    socials: [],
  };

  it("writes each entry on one line with whole addresses", () => {
    const text = llmsText(site, {
      ...empty,
      projects: [project],
      notes: [note],
      socials,
    });
    expect(text).toContain(
      "- [A bracketed note](https://example.workers.dev/notes/a-note): About something",
    );
    expect(text).toContain("- Queue: 40% shorter waits.");
    expect(text).toContain("- [GitHub](https://github.com/someone)");
    expect(text).not.toContain("(#)");
  });

  it("leaves out sections with nothing in them", () => {
    const text = llmsText(site, empty);
    expect(text).toMatch(/^# Abhishek Jaiswar\n/);
    expect(text).not.toContain("## Services");
    expect(text).toContain("## Pages");
  });
});
