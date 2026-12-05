/* Every repo GitHub gives the site, each with a switch. Switching one off adds
   its name to the repos left out, the same list as under Settings, GitHub. */
import { GITHUB_DEFAULTS } from "@repo/db";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { setRepoShown } from "@/lib/content/actions";
import { KEPT_MS, listGithubRepos } from "@/lib/content/github-repos";
import { getSetting } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf, formatDateTime, formatDay } from "@/lib/format";
import { ActiveSwitch } from "./ActiveSwitch";
import { FilterTable } from "./FilterTable";
import { RefreshRepos } from "./RefreshRepos";

export async function GithubRepos({ written }: { written: string[] }) {
  const stored = (await getSetting(getDb(), "github"))?.value;
  const settings = { ...GITHUB_DEFAULTS, ...(stored as object | undefined) };
  const listing = await listGithubRepos(getDb(), settings.username, {
    token: process.env.GITHUB_TOKEN?.trim(),
  });
  const left = new Set(settings.hidden.map((name) => name.toLowerCase()));
  /* an entry of the same name above shows in a repo's place */
  const replaced = new Set(written.map((name) => name.toLowerCase()));
  const repos = listing.repos ?? [];
  const off = repos.filter((repo) => left.has(repo.name.toLowerCase())).length;

  return (
    <section aria-labelledby="github-repos" className="mt-10 space-y-3">
      <div className="space-y-1">
        <h2 id="github-repos" className="text-lg font-semibold">
          From GitHub
        </h2>
        <p className="text-muted-foreground text-sm">
          {listing.repos &&
            `${countOf(repos.length, "public repo")}${off ? `, ${off} hidden` : ""}. `}
          A hidden repo is left off the projects page, languages and recent
          commits until you switch it back.{" "}
          {!settings.repoList && "The repo list is currently turned off in "}
          <Link
            href="/settings/github"
            className="underline underline-offset-4"
          >
            {settings.repoList ? "GitHub settings" : "GitHub settings."}
          </Link>
        </p>
      </div>
      {listing.repos && (
        <p className="text-muted-foreground text-xs">
          Read from GitHub {formatDateTime(listing.readAt)}. It is read again
          every {KEPT_MS / 3_600_000} hours, or when you refresh.
        </p>
      )}
      {listing.problem && (
        <p role="alert" className="text-destructive text-sm">
          {listing.problem}
        </p>
      )}
      {/* with no list there is no search box to sit beside */}
      {!listing.repos && <RefreshRepos />}
      {listing.repos && (
        <FilterTable
          label="GitHub repos"
          action={<RefreshRepos />}
          head={
            <>
              <TableHead className="md:w-[30%]">Repo</TableHead>
              <TableHead className="hidden md:table-cell">Details</TableHead>
              <TableHead className="hidden w-32 lg:table-cell">
                Updated
              </TableHead>
              <TableHead className="w-28">Visibility</TableHead>
            </>
          }
          rows={repos.map((repo, index) => {
            const hidden = left.has(repo.name.toLowerCase());
            const own = replaced.has(repo.name.toLowerCase());
            const detail = [repo.language, repo.description]
              .filter(Boolean)
              .join(" · ");
            return {
              id: index,
              text: [
                repo.name,
                detail,
                hidden && "hidden",
                repo.archived && "archived",
              ]
                .filter(Boolean)
                .join(" "),
              row: (
                <TableRow key={repo.name}>
                  <TableCell>
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`line-clamp-2 break-all rounded-sm font-medium underline-offset-4 hover:underline ${hidden ? "text-muted-foreground" : ""}`}
                    >
                      {repo.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    {repo.archived && (
                      <Badge variant="secondary" className="mt-1">
                        archived
                      </Badge>
                    )}
                    {own && (
                      <p className="text-muted-foreground text-xs">
                        your entry above shows instead
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden md:table-cell">
                    <p className="line-clamp-1 break-all">{detail}</p>
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden whitespace-nowrap tabular-nums lg:table-cell">
                    {formatDay(repo.updated)}
                  </TableCell>
                  <TableCell>
                    <ActiveSwitch
                      title={repo.name}
                      active={!hidden}
                      save={setRepoShown.bind(null, repo.name)}
                    />
                  </TableCell>
                </TableRow>
              ),
            };
          })}
        />
      )}
    </section>
  );
}
