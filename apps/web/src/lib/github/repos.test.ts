import { describe, expect, it } from "vitest";
import type { Repo } from "../data/types";
import type { RawUser } from "./activity";
import { mergeRepos, toRepos } from "./repos";

type Node = RawUser["repositories"]["nodes"][number];

const node = (name: string, more: Partial<Node> = {}): Node => ({
  name,
  description: "A thing.",
  url: `https://github.com/octocat/${name}`,
  homepageUrl: "",
  stargazerCount: 0,
  isArchived: false,
  pushedAt: "2026-11-01T08:00:00Z",
  primaryLanguage: { name: "Go", color: "#00ADD8" },
  repositoryTopics: { nodes: [] },
  languages: null,
  ...more,
});

const topics = (...names: string[]) => ({
  nodes: names.map((name) => ({ topic: { name } })),
});

const read = (...nodes: Node[]) =>
  toRepos({ repositories: { totalCount: nodes.length, nodes } } as RawUser, {
    username: "octocat",
    hidden: ["Coursework"],
  });

describe("toRepos", () => {
  it("leaves out hidden repos, empty ones and the profile readme", () => {
    const repos = read(
      node("app"),
      node("coursework"),
      node("OctoCat"),
      node("empty", { pushedAt: null }),
    );
    expect(repos.map((repo) => repo.name)).toEqual(["app"]);
  });

  it("takes the filter from a topic and shows up to four others", () => {
    const [repo] = read(
      node("app", {
        repositoryTopics: topics("a", "product", "b", "c", "d", "e"),
      }),
    );
    expect(repo!.kind).toBe("product");
    expect(repo!.topics).toEqual(["a", "b", "c", "d"]);
  });

  it("completes a website and drops one that is not a web address", () => {
    const [bare, full, script] = read(
      node("bare", { homepageUrl: "app.example.com" }),
      node("full", { homepageUrl: "http://example.com/x" }),
      node("script", { homepageUrl: "javascript:alert(1)" }),
    );
    expect(bare!.homepage).toBe("https://app.example.com");
    expect(full!.homepage).toBe("http://example.com/x");
    expect(script!.homepage).toBeUndefined();
  });
});

describe("mergeRepos", () => {
  const entry = (name: string, updated: string): Repo => ({
    name,
    description: "",
    topics: [],
    language: "",
    stars: null,
    updated,
  });

  it("lists newest first, with an admin entry standing in by name", () => {
    const merged = mergeRepos(
      [entry("app", "2026-11-01"), entry("tool", "2026-09-01")],
      [entry("App", "2026-08-01"), entry("private-work", "2026-10-01")],
    );
    expect(merged.map((repo) => repo.name)).toEqual([
      "private-work",
      "tool",
      "App",
    ]);
  });
});
