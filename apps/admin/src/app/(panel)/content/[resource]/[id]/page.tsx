import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteEntry } from "@/components/content/DeleteEntry";
import { DrawerPanel } from "@/components/content/DrawerPanel";
import { EntryForm } from "@/components/content/EntryForm";
import { removeEntry, saveEntry } from "@/lib/content/actions";
import { parseId, toFormValues } from "@/lib/content/form";
import { requireResource } from "@/lib/content/guard";
import { findResource } from "@/lib/content/resources";
import { getEntry } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/format";

type Props = PageProps<"/content/[resource]/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = findResource((await params).resource);
  return { title: resource && `Edit ${resource.noun}` };
}

export default async function EditEntryPage({ params }: Props) {
  const resource = await requireResource(params);
  const id = parseId((await params).id);
  const row = id === null ? null : await getEntry(getDb(), resource, id);
  if (!row) notFound();

  const list = `/content/${resource.slug}`;
  const { title } = resource.summary(row);

  return (
    <DrawerPanel
      title={title}
      note={`${row.active === false ? "Hidden from the website. " : ""}Last edited ${formatDate(row.updatedAt)}`}
    >
      <EntryForm
        key={row.id}
        fields={resource.fields}
        values={toFormValues(resource.fields, row)}
        action={saveEntry.bind(null, resource.slug, row.id)}
        cancelHref={list}
        submitLabel="Save changes"
      />
      <div className="mt-10 border-t pt-5">
        <DeleteEntry
          noun={resource.noun}
          title={title}
          action={removeEntry.bind(null, resource.slug, row.id)}
        />
      </div>
    </DrawerPanel>
  );
}
