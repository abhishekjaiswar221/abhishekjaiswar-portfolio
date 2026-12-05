import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryForm } from "@/components/content/EntryForm";
import { PageHeader } from "@/components/content/PageHeader";
import { requireAdmin } from "@/lib/auth/dal";
import { saveSettings } from "@/lib/content/actions";
import { findSetting } from "@/lib/content/settings";
import { getSetting } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/format";

type Props = PageProps<"/settings/[setting]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findSetting((await params).setting)?.title };
}

export default async function SettingPage({ params }: Props) {
  await requireAdmin();
  const setting = findSetting((await params).setting);
  if (!setting) notFound();
  const row = await getSetting(getDb(), setting.key);
  const value = row?.value ?? setting.initial;
  const edited = row
    ? `Last edited ${formatDate(row.updatedAt)}`
    : "Not saved yet";

  return (
    <>
      <PageHeader title={setting.title} note={`${setting.place}. ${edited}.`} />
      <div className="bg-card rounded-lg border p-4 md:p-6">
        <EntryForm
          key={setting.key}
          fields={setting.fields}
          values={value ? setting.toValues(value) : {}}
          action={saveSettings.bind(null, setting.slug)}
          submitLabel="Save changes"
          wide
        />
      </div>
    </>
  );
}
