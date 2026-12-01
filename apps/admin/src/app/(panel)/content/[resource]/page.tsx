import type { Metadata } from "next";
import Link from "next/link";
import { EntryList } from "@/components/content/EntryList";
import { PageHeader } from "@/components/content/PageHeader";
import { Button } from "@/components/ui/button";
import { requireResource } from "@/lib/content/guard";
import { siteBehind } from "@/lib/content/notices";
import { findResource } from "@/lib/content/resources";
import { listEntries } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf } from "@/lib/format";

type Props = PageProps<"/content/[resource]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findResource((await params).resource)?.title };
}

export default async function ListPage({ params, searchParams }: Props) {
  const resource = await requireResource(params);
  const rows = await listEntries(getDb(), resource);
  const { saved, deleted, site } = await searchParams;
  const savedRow = rows.find((row) => String(row.id) === saved);
  const change = savedRow
    ? `Saved “${resource.summary(savedRow).title}”.`
    : deleted
      ? `The ${resource.noun} was deleted.`
      : null;
  const behind = site === "stale" ? siteBehind : null;
  const status = [change, behind].filter(Boolean).join(" ") || null;
  const newHref = `/content/${resource.slug}/new`;

  return (
    <>
      <PageHeader
        title={resource.title}
        note={
          rows.length > 0
            ? `${countOf(rows.length, resource.noun)}. ${resource.place}.`
            : `${resource.place}.`
        }
        action={
          rows.length > 0 && (
            <Button asChild className="h-11 sm:h-9">
              <Link href={newHref}>New {resource.noun}</Link>
            </Button>
          )
        }
      />
      {/* always here, so screen readers notice when the text arrives */}
      <p role="status" className="not-empty:mb-3 text-sm font-medium">
        {status}
      </p>
      {rows.length > 0 ? (
        <EntryList resource={resource} rows={rows} />
      ) : (
        <div className="border-input flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground text-sm">
            No {resource.noun}s yet.
          </p>
          <Button asChild className="h-11 sm:h-9">
            <Link href={newHref}>Add the first {resource.noun}</Link>
          </Button>
        </div>
      )}
    </>
  );
}
