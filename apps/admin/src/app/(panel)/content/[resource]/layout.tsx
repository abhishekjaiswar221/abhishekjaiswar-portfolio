/* A list of one kind of content as a table. Its entries, and the form for a new
   one, open in a sidebar over it. */
import Link from "next/link";
import { EntryDrawer } from "@/components/content/EntryDrawer";
import { EntryList } from "@/components/content/EntryList";
import { PageHeader } from "@/components/content/PageHeader";
import { Button } from "@/components/ui/button";
import { requireResource } from "@/lib/content/guard";
import { listEntries } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf } from "@/lib/format";

export default async function ResourceLayout({
  params,
  children,
}: LayoutProps<"/content/[resource]">) {
  const resource = await requireResource(params);
  const rows = await listEntries(getDb(), resource);
  const list = `/content/${resource.slug}`;
  const newHref = `${list}/new`;

  return (
    <div data-wide>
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
              <Link href={newHref} scroll={false}>
                New {resource.noun}
              </Link>
            </Button>
          )
        }
      />
      <EntryDrawer
        key={resource.slug}
        listHref={list}
        wide={resource.fields.some((field) => field.kind === "markdown")}
      >
        {children}
      </EntryDrawer>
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
    </div>
  );
}
