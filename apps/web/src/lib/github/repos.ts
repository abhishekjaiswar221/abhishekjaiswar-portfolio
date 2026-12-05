/* The projects page's list: public repos from GitHub, with the entries kept in
   the admin beside them. */
import type { Repo } from "../data/types";
import { isRepoKind } from "../repos";
import { indianDay, type RawUser } from "./activity";

const TOPICS = 4;

/* the "website" box on a repo takes anything, often without https:// */
function website(value: string | null) {
  const typed = value?.trim();
  if (!typed) return undefined;
  const address = /^[a-z][a-z\d+.-]*:/i.test(typed)
    ? typed
    : `https://${typed}`;
  return /^https?:\/\//i.test(address) && URL.canParse(address)
    ? address
    : undefined;
}

export function toRepos(
  user: RawUser,
  { username, hidden }: { username: string; hidden: string[] },
): Repo[] {
  /* the repo named after the account only holds the profile's readme */
  const skipped = new Set(
    [username, ...hidden].map((name) => name.toLowerCase()),
  );
  return user.repositories.nodes.flatMap((node) => {
    /* never pushed to: nothing to show yet */
    if (!node.pushedAt || skipped.has(node.name.toLowerCase())) return [];
    const topics = node.repositoryTopics.nodes.map(({ topic }) => topic.name);
    return [
      {
        name: node.name,
        description: node.description ?? "",
        /* a topic of client, product or tool files it under that filter */
        kind: topics.find(isRepoKind),
        topics: topics.filter((t) => !isRepoKind(t)).slice(0, TOPICS),
        language: node.primaryLanguage?.name ?? "",
        color: node.primaryLanguage?.color ?? undefined,
        stars: node.stargazerCount,
        updated: indianDay(node.pushedAt),
        archived: node.isArchived,
        homepage: website(node.homepageUrl),
        code: node.url,
      },
    ];
  });
}

/* newest first; an admin entry with a repo's name stands in for it */
export function mergeRepos(github: Repo[], manual: Repo[]): Repo[] {
  const written = new Set(manual.map((repo) => repo.name.toLowerCase()));
  return [
    ...github.filter((repo) => !written.has(repo.name.toLowerCase())),
    ...manual,
  ].sort(
    (a, b) =>
      b.updated.localeCompare(a.updated) || a.name.localeCompare(b.name),
  );
}
