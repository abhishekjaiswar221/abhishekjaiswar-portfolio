/* Turns GitHub's answer into what the activity section shows. No network here,
   so tests can feed it made-up answers. */

/* Repos are asked for as public only: no private name or commit message can
   reach the page. */
export const ACTIVITY_QUERY = `
query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date weekday contributionCount contributionLevel }
        }
      }
    }
    repositories(
      first: 100
      privacy: PUBLIC
      ownerAffiliations: OWNER
      isFork: false
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        description
        url
        homepageUrl
        stargazerCount
        isArchived
        pushedAt
        primaryLanguage { name color }
        repositoryTopics(first: 20) { nodes { topic { name } } }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    recent: repositories(
      first: 10
      privacy: PUBLIC
      ownerAffiliations: OWNER
      isFork: false
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      nodes {
        name
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 15) {
                nodes {
                  messageHeadline
                  committedDate
                  url
                  parents { totalCount }
                  author { user { login } }
                }
              }
            }
          }
        }
      }
    }
  }
}`;

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

type RawCommit = {
  messageHeadline: string;
  committedDate: string;
  url: string;
  parents: { totalCount: number };
  author: { user: { login: string } | null } | null;
};

export type RawUser = {
  contributionsCollection: {
    contributionCalendar: {
      totalContributions: number;
      weeks: {
        contributionDays: {
          date: string;
          /* 0 is Sunday */
          weekday: number;
          contributionCount: number;
          contributionLevel: keyof typeof LEVELS;
        }[];
      }[];
    };
  };
  repositories: {
    totalCount: number;
    nodes: {
      name: string;
      description: string | null;
      url: string;
      homepageUrl: string | null;
      stargazerCount: number;
      isArchived: boolean;
      pushedAt: string | null;
      primaryLanguage: { name: string; color: string | null } | null;
      repositoryTopics: { nodes: { topic: { name: string } }[] };
      languages: {
        edges: { size: number; node: { name: string; color: string | null } }[];
      } | null;
    }[];
  };
  recent: {
    nodes: {
      name: string;
      defaultBranchRef: {
        target: { history?: { nodes: RawCommit[] } } | null;
      } | null;
    }[];
  };
};

export type Day = {
  date: string;
  weekday: number;
  count: number;
  level: (typeof LEVELS)[keyof typeof LEVELS];
};

export type Language = { name: string; color: string | null; percent: number };

export type Commit = {
  repo: string;
  message: string;
  /* the day it was made, in India */
  date: string;
  url: string;
};

export type Activity = {
  total: number;
  repos: number;
  weeks: Day[][];
  longestStreak: number;
  best: Day | null;
  languages: Language[];
  commits: Commit[];
};

const NAMED_LANGUAGES = 4;
/* so one busy repo doesn't fill the whole list */
const PER_REPO = 3;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

export const indianDay = (instant: string) =>
  new Date(Date.parse(instant) + IST_OFFSET).toISOString().slice(0, 10);

function longestStreak(days: Day[]) {
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
}

/* shares of all code by size: the largest few by name, the rest as "Other" */
function languageShares(repos: RawUser["repositories"]["nodes"]): Language[] {
  const sizes = new Map<string, { color: string | null; size: number }>();
  for (const repo of repos) {
    for (const { size, node } of repo.languages?.edges ?? []) {
      const found = sizes.get(node.name) ?? { color: node.color, size: 0 };
      found.size += size;
      sizes.set(node.name, found);
    }
  }
  const sorted = [...sizes]
    .map(([name, value]) => ({ name, ...value }))
    .sort((a, b) => b.size - a.size);
  const sum = (list: typeof sorted) =>
    list.reduce((total, language) => total + language.size, 0);
  const all = sum(sorted);
  if (all === 0) return [];
  const share = (size: number) => Math.round((size / all) * 100);
  const shares: Language[] = sorted
    .slice(0, NAMED_LANGUAGES)
    .map(({ name, color, size }) => ({ name, color, percent: share(size) }));
  const rest = share(sum(sorted.slice(NAMED_LANGUAGES)));
  shares.push({ name: "Other", color: null, percent: rest });
  return shares.filter((language) => language.percent > 0);
}

/* the owner's own commits, newest first, without merges or bots */
function recentCommits(
  repos: RawUser["recent"]["nodes"],
  username: string,
  count: number,
): Commit[] {
  const owner = username.toLowerCase();
  return repos
    .flatMap((repo) =>
      (repo.defaultBranchRef?.target?.history?.nodes ?? [])
        .filter(
          (commit) =>
            commit.parents.totalCount < 2 &&
            commit.author?.user?.login.toLowerCase() === owner,
        )
        .slice(0, PER_REPO)
        .map((commit) => ({ repo: repo.name, commit })),
    )
    .sort(
      (a, b) =>
        Date.parse(b.commit.committedDate) - Date.parse(a.commit.committedDate),
    )
    .slice(0, count)
    .map(({ repo, commit }) => ({
      repo,
      message: commit.messageHeadline,
      date: indianDay(commit.committedDate),
      url: commit.url,
    }));
}

export function toActivity(
  user: RawUser,
  options: { username: string; hidden: string[]; commitCount: number },
): Activity {
  const hidden = new Set(options.hidden.map((name) => name.toLowerCase()));
  const shown = (repo: { name: string }) =>
    !hidden.has(repo.name.toLowerCase());
  const calendar = user.contributionsCollection.contributionCalendar;
  const weeks = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      weekday: day.weekday,
      count: day.contributionCount,
      level: LEVELS[day.contributionLevel],
    })),
  );
  const days: Day[] = weeks.flat();
  const best = days.reduce<Day | null>(
    (top, day) => (day.count > (top?.count ?? 0) ? day : top),
    null,
  );
  return {
    total: calendar.totalContributions,
    repos: user.repositories.totalCount,
    weeks,
    longestStreak: longestStreak(days),
    best,
    languages: languageShares(user.repositories.nodes.filter(shown)),
    commits: recentCommits(
      user.recent.nodes.filter(shown),
      options.username,
      options.commitCount,
    ),
  };
}
