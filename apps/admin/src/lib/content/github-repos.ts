/* The account's public repos, as the site lists them: forks, repos never pushed
   to and the profile's own repo are left out. Public repos need no token; one
   in GITHUB_TOKEN only raises GitHub's hourly limit.

   The list is stored in the database, so it lasts across restarts, and GitHub
   is asked again only once it is old or when someone presses refresh. */
import type { Database, GithubRepo, GithubRepoList } from "@repo/db";
import { getSetting, saveSetting } from "./store";

export type RepoListing =
  /* with both, GitHub could not be read and this is the list from before */
  | { repos: GithubRepo[]; readAt: Date; problem?: string }
  | { repos?: undefined; problem: string };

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
export const KEPT_MS = 6 * 60 * 60 * 1000;

export async function listGithubRepos(
  db: Database,
  username: string,
  {
    token,
    fresh = false,
    send = fetch,
    now = Date.now(),
  }: {
    token?: string;
    /* ask GitHub however new the stored list is */
    fresh?: boolean;
    send?: typeof fetch;
    now?: number;
  } = {},
): Promise<RepoListing> {
  const stored = (await getSetting(db, "githubRepos"))?.value as
    GithubRepoList | undefined;
  const held =
    stored?.username === username
      ? { repos: stored.repos, readAt: new Date(stored.readAt) }
      : undefined;
  if (!fresh && held && now - held.readAt.getTime() < KEPT_MS) return held;
  const failed = (problem: string): RepoListing =>
    held ? { ...held, problem } : { problem };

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
        return failed(
          "GitHub's hourly limit is used up. Try later, or set GITHUB_TOKEN for the admin.",
        );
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
    const readAt = new Date(now);
    await saveSetting(db, "githubRepos", {
      username,
      readAt: readAt.toISOString(),
      repos,
    });
    return { repos, readAt };
  } catch (error) {
    console.error("GitHub's repo list could not be read:", error);
    return failed("GitHub couldn't be read. Try again later.");
  }
}
