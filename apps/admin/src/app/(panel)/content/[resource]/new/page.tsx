import type { Metadata } from "next";
import { DrawerPanel } from "@/components/content/DrawerPanel";
import { EntryForm } from "@/components/content/EntryForm";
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

  return (
    <DrawerPanel title={`New ${resource.noun}`} note={`${resource.place}.`}>
      <EntryForm
        fields={resource.fields}
        values={{}}
        action={saveEntry.bind(null, resource.slug, null)}
        cancelHref={`/content/${resource.slug}`}
        submitLabel={`Add ${resource.noun}`}
      />
    </DrawerPanel>
  );
}
