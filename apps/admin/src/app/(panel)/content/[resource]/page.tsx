import type { Metadata } from "next";
import { parseId } from "@/lib/content/form";
import { requireResource } from "@/lib/content/guard";
import { siteBehind } from "@/lib/content/notices";
import { findResource } from "@/lib/content/resources";
import { getEntry } from "@/lib/content/store";
import { getDb } from "@/lib/db";

type Props = PageProps<"/content/[resource]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findResource((await params).resource)?.title };
}

/* the table is the layout's; this says what just happened to it */
export default async function ListPage({ params, searchParams }: Props) {
  const resource = await requireResource(params);
  const { saved, deleted, site } = await searchParams;
  const savedId = parseId(Number(saved));
  const savedRow =
    savedId === null ? null : await getEntry(getDb(), resource, savedId);
  const change = savedRow
    ? `Saved “${resource.summary(savedRow).title}”.`
    : deleted
      ? `The ${resource.noun} was deleted.`
      : null;
  const behind = site === "stale" ? siteBehind : null;
  const status = [change, behind].filter(Boolean).join(" ") || null;

  return (
    /* always here, so screen readers notice when the text arrives */
    <p role="status" className="not-empty:mb-3 text-sm font-medium">
      {status}
    </p>
  );
}
