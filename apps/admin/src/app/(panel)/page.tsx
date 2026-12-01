import Link from "next/link";
import { PageHeader } from "@/components/content/PageHeader";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/dal";
import { sections } from "@/lib/content/resources";
import { settingForms } from "@/lib/content/settings";
import { countEntries, listSettings } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf, formatDate } from "@/lib/format";

export default async function OverviewPage() {
  await requireAdmin();
  const db = getDb();
  const areas = await Promise.all(
    sections.map(async (section) => ({
      title: section.title,
      resources: await Promise.all(
        section.resources.map(async (resource) => ({
          resource,
          ...(await countEntries(db, resource)),
        })),
      ),
    })),
  );
  const saved = new Map(
    (await listSettings(db)).map((row) => [row.key, row.updatedAt]),
  );

  return (
    <>
      <PageHeader title="Overview" note="Everything the site shows." />
      <div className="space-y-8">
        {areas.map((area) => (
          <section key={area.title}>
            <h2 className="pb-2 text-sm font-semibold">{area.title}</h2>
            <ul className="divide-y border-y">
              {area.resources.map(({ resource, total, updatedAt }) => (
                <li key={resource.slug} className="flex items-center gap-4">
                  <Link
                    href={`/content/${resource.slug}`}
                    className="group flex min-h-14 min-w-0 flex-1 flex-col justify-center rounded-sm py-2"
                  >
                    <span className="text-[0.9375rem] font-medium underline-offset-4 group-hover:underline">
                      {resource.title}
                    </span>
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {countOf(total, resource.noun)}
                      {updatedAt && `, last edited ${formatDate(updatedAt)}`}
                    </span>
                  </Link>
                  <Button asChild variant="ghost" className="h-11 sm:h-8">
                    <Link
                      href={`/content/${resource.slug}/new`}
                      aria-label={`Add ${resource.noun}`}
                    >
                      Add
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2 className="pb-2 text-sm font-semibold">Settings</h2>
          <ul className="divide-y border-y">
            {settingForms.map(({ key, slug, title }) => {
              const updatedAt = saved.get(key);
              return (
                <li key={key}>
                  <Link
                    href={`/settings/${slug}`}
                    className="group flex min-h-14 flex-col justify-center rounded-sm py-2"
                  >
                    <span className="text-[0.9375rem] font-medium underline-offset-4 group-hover:underline">
                      {title}
                    </span>
                    <span className="text-muted-foreground text-sm tabular-nums">
                      {updatedAt
                        ? `Last edited ${formatDate(updatedAt)}`
                        : "Not saved yet"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
