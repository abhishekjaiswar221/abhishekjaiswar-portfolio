/* Reads GitHub for the activity section and the projects page. The answer is
   kept for six hours; if a later read fails, the last good one stays up. A change
   saved in the admin, or its refresh button, makes the next visit read again. */
import "server-only";
import type { GithubSettings } from "@repo/db";
import { unstable_cache } from "next/cache";
import {
  ACTIVITY_QUERY,
  type Activity,
  type RawUser,
  toActivity,
} from "./activity";
import { toRepos } from "./repos";

const KEPT_SECONDS = 6 * 60 * 60;

const readUser = unstable_cache(
  async (username: string): Promise<RawUser> => {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.GITHUB_TOKEN?.trim()}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query: ACTIVITY_QUERY,
        variables: { login: username },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}.`);
    const { data, errors } = (await response.json()) as {
      data?: { user: RawUser | null };
      errors?: { message: string }[];
    };
    /* thrown, so a bad answer is never the one kept */
    if (errors?.length) throw new Error(`GitHub: ${errors[0]!.message}`);
    if (!data?.user) throw new Error(`GitHub has no user ${username}.`);
    return data.user;
  },
  /* renamed when the query asks for more, so an older answer is not reused */
  ["github-user-2"],
  { revalidate: KEPT_SECONDS },
);

/* null when there is no token or GitHub can't be read: the pages then do
   without it rather than failing */
async function fromGithub<T>(
  username: string,
  shape: (user: RawUser) => T,
): Promise<T | null> {
  if (!process.env.GITHUB_TOKEN?.trim()) return null;
  try {
    return shape(await readUser(username));
  } catch (error) {
    console.error("GitHub could not be read:", error);
    return null;
  }
}

export const getActivity = (
  settings: GithubSettings,
): Promise<Activity | null> =>
  fromGithub(settings.username, (user) => toActivity(user, settings));

export const getGithubRepos = (settings: GithubSettings) =>
  fromGithub(settings.username, (user) => toRepos(user, settings));
