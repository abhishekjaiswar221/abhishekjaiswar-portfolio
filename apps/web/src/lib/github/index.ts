/* Reads GitHub for the activity section. The answer is kept for an hour; if a
   later read fails, the last good one stays on the page. */
import "server-only";
import type { GithubSettings } from "@repo/db";
import { unstable_cache } from "next/cache";
import {
  ACTIVITY_QUERY,
  type Activity,
  type RawUser,
  toActivity,
} from "./activity";

const HOUR = 60 * 60;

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
  ["github-activity"],
  { revalidate: HOUR },
);

/* null when there is no token or GitHub can't be read: the page then leaves the
   section out rather than failing */
export async function getActivity(
  settings: GithubSettings,
): Promise<Activity | null> {
  if (!process.env.GITHUB_TOKEN?.trim()) return null;
  try {
    return toActivity(await readUser(settings.username), settings);
  } catch (error) {
    console.error("The GitHub activity could not be read:", error);
    return null;
  }
}
