import type { Metadata } from "next";
import { EntryForm } from "@/components/content/EntryForm";
import { PageHeader } from "@/components/content/PageHeader";
import { saveEntry } from "@/lib/content/actions";
import { requireResource } from "@/lib/content/guard";
import { findResource } from "@/lib/content/resources";

type Props = PageProps<"/content/[resource]/new">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = findResource((await params).resource);
  return { title: resource && `New ${resource.noun}` };
}

export default async function NewEntryPage({ params }: Props) {
  const resource = await requireResource(params);
  const list = `/content/${resource.slug}`;

  return (
    <>
      <PageHeader
        title={`New ${resource.noun}`}
        back={{ href: list, label: resource.title }}
      />
      <EntryForm
        fields={resource.fields}
        values={{}}
        action={saveEntry.bind(null, resource.slug, null)}
        cancelHref={list}
        submitLabel={`Add ${resource.noun}`}
      />
    </>
  );
}
