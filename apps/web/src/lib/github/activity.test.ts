import { describe, expect, it } from "vitest";
import { type RawUser, toActivity } from "./activity";

const day = (date: string, contributionCount: number) => ({
  date,
  weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
  contributionCount,
  contributionLevel: contributionCount
    ? ("SECOND_QUARTILE" as const)
    : ("NONE" as const),
});

const repo = (name: string, sizes: Record<string, number>) => ({
  name,
  description: null,
  url: `https://github.com/octocat/${name}`,
  homepageUrl: null,
  stargazerCount: 0,
  isArchived: false,
  pushedAt: "2026-11-01T08:00:00Z",
  primaryLanguage: null,
  repositoryTopics: { nodes: [] },
  languages: {
    edges: Object.entries(sizes).map(([language, size]) => ({
      size,
      node: { name: language, color: null },
    })),
  },
});

const commit = (
  messageHeadline: string,
  committedDate: string,
  { parents = 1, login = "Octocat" as string | null } = {},
) => ({
  messageHeadline,
  committedDate,
  url: `https://github.com/octocat/x/commit/${messageHeadline}`,
  parents: { totalCount: parents },
  author: { user: login ? { login } : null },
});

const history = (name: string, nodes: ReturnType<typeof commit>[]) => ({
  name,
  defaultBranchRef: { target: { history: { nodes } } },
});

const user: RawUser = {
  contributionsCollection: {
    contributionCalendar: {
      totalContributions: 15,
      weeks: [
        {
          contributionDays: [
            day("2026-11-05", 0),
            day("2026-11-06", 2),
            day("2026-11-07", 1),
          ],
        },
        { contributionDays: [day("2026-11-08", 9), day("2026-11-09", 3)] },
      ],
    },
  },
  repositories: {
    totalCount: 3,
    nodes: [
      repo("app", { TypeScript: 50, CSS: 10 }),
      repo("tools", { Go: 20, Java: 10, Shell: 6, HTML: 4 }),
      repo("coursework", { Python: 900 }),
    ],
  },
  recent: {
    nodes: [
      history("app", [
        commit("late-night", "2026-11-09T20:00:00Z"),
        commit("merge", "2026-11-09T10:00:00Z", { parents: 2 }),
        commit("bot", "2026-11-09T09:00:00Z", { login: "renovate[bot]" }),
        commit("unknown", "2026-11-09T08:00:00Z", { login: null }),
        commit("second", "2026-11-08T08:00:00Z"),
        commit("third", "2026-11-07T08:00:00Z"),
        commit("fourth", "2026-11-06T08:00:00Z"),
      ]),
      history("coursework", [commit("homework", "2026-11-10T08:00:00Z")]),
      history("tools", [commit("older", "2026-11-01T08:00:00Z")]),
      { name: "empty", defaultBranchRef: null },
    ],
  },
};

const options = {
  username: "octocat",
  hidden: ["Coursework"],
  commitCount: 5,
};

describe("toActivity", () => {
  const activity = toActivity(user, options);

  it("finds the longest streak and the best day", () => {
    expect(activity.longestStreak).toBe(4);
    expect(activity.best).toMatchObject({ date: "2026-11-08", count: 9 });
  });

  it("names the largest languages and sums the rest", () => {
    expect(activity.languages.map((l) => [l.name, l.percent])).toEqual([
      ["TypeScript", 50],
      ["Go", 20],
      ["CSS", 10],
      ["Java", 10],
      ["Other", 10],
    ]);
  });

  it("lists the owner's commits without merges, bots or hidden repos", () => {
    expect(activity.commits.map((c) => c.message)).toEqual([
      "late-night",
      "second",
      "third",
      "older",
    ]);
  });

  it("dates a commit by the day in India", () => {
    expect(activity.commits[0]!.date).toBe("2026-11-10");
  });

  it("stops at the number asked for", () => {
    const two = toActivity(user, { ...options, commitCount: 2 });
    expect(two.commits).toHaveLength(2);
  });
});
