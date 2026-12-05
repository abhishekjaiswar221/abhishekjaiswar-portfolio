/* A list of one kind of content as a table. Its entries, and the form for a new
   one, open in a sidebar over it. */
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { EntryDrawer } from "@/components/content/EntryDrawer";
import { EntryList } from "@/components/content/EntryList";
import { GithubRepos } from "@/components/content/GithubRepos";
import { ListSkeleton } from "@/components/content/ListSkeleton";
import { PageHeader } from "@/components/content/PageHeader";
import { Button } from "@/components/ui/button";
import { requireResource } from "@/lib/content/guard";
import type { Resource } from "@/lib/content/resource";
import { listEntries } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf } from "@/lib/format";

export default async function ResourceLayout({
  params,
  children,
}: LayoutProps<"/content/[resource]">) {
  const resource = await requireResource(params);

  return (
    <>
      <EntryDrawer
        key={resource.slug}
        listHref={`/content/${resource.slug}`}
        wide={resource.fields.some((field) => field.kind === "markdown")}
      >
        {children}
      </EntryDrawer>
      {/* a boundary of the list's own: one above this layout would cover the
          table each time an entry is opened */}
      <Suspense key={`list-${resource.slug}`} fallback={<ListSkeleton />}>
        <List resource={resource} />
      </Suspense>
      {resource.slug === "repos" && (
        <Suspense fallback={<ListSkeleton />}>
          <WithGithub resource={resource} />
        </Suspense>
      )}
    </>
  );
}

/* under the entries added by hand, everything GitHub lists */
async function WithGithub({ resource }: { resource: Resource }) {
  const rows = await listEntries(getDb(), resource);
  const written = rows
    .filter((row) => row.active !== false)
    .map((row) => resource.summary(row).title);
  return <GithubRepos written={written} />;
}

async function List({ resource }: { resource: Resource }) {
  const rows = await listEntries(getDb(), resource);
  const newHref = `/content/${resource.slug}/new`;
  const hidden = rows.filter((row) => row.active === false).length;
  const tally = `${countOf(rows.length, resource.noun)}${hidden ? `, ${hidden} hidden` : ""}`;

  return (
    <>
      <PageHeader
        title={resource.title}
        note={
          rows.length > 0
            ? `${tally}. ${resource.place}.`
            : `${resource.place}.`
        }
        action={
          rows.length > 0 && (
            <Button asChild className="h-11 sm:h-9">
              <Link href={newHref} scroll={false}>
                <PlusIcon />
                New {resource.noun}
              </Link>
            </Button>
          )
        }
      />
      {rows.length > 0 ? (
        <EntryList resource={resource} rows={rows} />
      ) : (
        <div className="border-input flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground text-sm">
            No {resource.noun}s yet.
          </p>
          <Button asChild className="h-11 sm:h-9">
            <Link href={newHref} scroll={false}>
              Add the first {resource.noun}
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
