/* The account's public repos, as the site lists them: forks, repos never pushed
   to and the profile's own repo are left out. Public repos need no token; one
   in GITHUB_TOKEN only raises GitHub's hourly limit. */
export type GithubRepo = {
  name: string;
  description: string;
  language: string;
  /* YYYY-MM-DD */
  updated: string;
  archived: boolean;
  url: string;
};

export type RepoListing = { repos: GithubRepo[] } | { problem: string };

type Answer = {
  name: string;
  description: string | null;
  language: string | null;
  pushed_at: string | null;
  archived: boolean;
  fork: boolean;
  private: boolean;
  html_url: string;
};

const PAGE = 100;
const PAGES = 5;
/* without a token GitHub allows 60 questions an hour, and every switch redraws
   the list */
export const KEPT_MS = 5 * 60 * 1000;

const kept = new Map<string, { at: number; repos: GithubRepo[] }>();

export async function listGithubRepos(
  username: string,
  {
    token,
    send = fetch,
    now = Date.now(),
  }: { token?: string; send?: typeof fetch; now?: number } = {},
): Promise<RepoListing> {
  const held = kept.get(username);
  if (held && now - held.at < KEPT_MS) return { repos: held.repos };

  try {
    const found: Answer[] = [];
    for (let page = 1; page <= PAGES; page++) {
      const response = await send(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&per_page=${PAGE}&page=${page}`,
        {
          headers: {
            accept: "application/vnd.github+json",
            "user-agent": "portfolio-admin",
            ...(token && { authorization: `Bearer ${token}` }),
          },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        },
      );
      if (response.status === 403 || response.status === 429) {
        return {
          problem:
            "GitHub's hourly limit is used up. Try later, or set GITHUB_TOKEN for the admin.",
        };
      }
      if (!response.ok) throw new Error(`GitHub answered ${response.status}.`);
      const batch = (await response.json()) as Answer[];
      found.push(...batch);
      if (batch.length < PAGE) break;
    }
    const repos = found.flatMap((repo) =>
      repo.fork ||
      repo.private ||
      !repo.pushed_at ||
      repo.name.toLowerCase() === username.toLowerCase()
        ? []
        : [
            {
              name: repo.name,
              description: repo.description ?? "",
              language: repo.language ?? "",
              updated: repo.pushed_at.slice(0, 10),
              archived: repo.archived,
              url: repo.html_url,
            },
          ],
    );
    kept.set(username, { at: now, repos });
    return { repos };
  } catch (error) {
    console.error("GitHub's repo list could not be read:", error);
    return { problem: "GitHub couldn't be read. Reload to try again." };
  }
}
