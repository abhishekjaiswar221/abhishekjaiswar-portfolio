import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/content/PageHeader";
import { NavIcon } from "@/components/shell/NavIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/dal";
import { countMessages, listMessages } from "@/lib/content/messages";
import { sections } from "@/lib/content/resources";
import { settingForms } from "@/lib/content/settings";
import { countEntries, listSettings } from "@/lib/content/store";
import { getDb } from "@/lib/db";
import { countOf, formatDate } from "@/lib/format";

/* how many of the newest messages the overview shows */
const LATEST = 4;

const grid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

/* the whole card opens its screen: the title's link is stretched over it */
function Card({
  href,
  title,
  note,
  action,
}: {
  href: string;
  title: string;
  note: string;
  action?: React.ReactNode;
}) {
  return (
    <li className="bg-card hover:border-input has-[a:focus-visible]:ring-ring/50 has-[a:focus-visible]:ring-3 relative flex items-start gap-3 rounded-xl border p-4 transition-colors">
      <span className="bg-muted has-[.text-tone-home]:bg-tone-home/12 has-[.text-tone-work]:bg-tone-work/12 has-[.text-tone-writing]:bg-tone-writing/12 has-[.text-tone-life]:bg-tone-life/12 has-[.text-tone-site]:bg-tone-site/12 has-[.text-tone-settings]:bg-tone-settings/12 grid size-9 shrink-0 place-items-center rounded-lg">
        <NavIcon href={href} className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          className="block truncate text-[0.9375rem] font-medium outline-none after:absolute after:inset-0"
        >
          {title}
        </Link>
        <p className="text-muted-foreground text-sm tabular-nums">{note}</p>
      </div>
      {action && <div className="relative">{action}</div>}
    </li>
  );
}

export default async function OverviewPage() {
  const user = await requireAdmin();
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
  const { total, unread } = await countMessages(db);
  const latest = (await listMessages(db)).slice(0, LATEST);

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        note="Everything the site shows."
      />
      <div className="space-y-8">
        <section aria-labelledby="inbox-title">
          <div className="flex items-baseline justify-between gap-3 pb-3">
            <h2 id="inbox-title" className="text-sm font-semibold">
              Inbox
            </h2>
            <Link
              href="/messages"
              className="text-muted-foreground hover:text-foreground text-sm tabular-nums underline-offset-4 hover:underline"
            >
              {countOf(total, "message")}, {unread} unread
            </Link>
          </div>
          {latest.length > 0 ? (
            <ul className="bg-card divide-y overflow-hidden rounded-xl border">
              {latest.map((message) => (
                <li key={message.id}>
                  <Link
                    href={`/messages/${message.id}`}
                    className="hover:bg-muted/50 grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-2 text-sm md:grid-cols-[14rem_minmax(0,1fr)_auto]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`truncate ${message.readAt ? "" : "font-semibold"}`}
                      >
                        {message.name}
                      </span>
                      {!message.readAt && (
                        <Badge variant="highlight">new</Badge>
                      )}
                    </span>
                    <span className="text-muted-foreground md:order-0 order-last col-span-2 truncate md:col-span-1">
                      {message.project}
                    </span>
                    <span className="text-muted-foreground whitespace-nowrap tabular-nums">
                      {formatDate(message.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-input text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
              No messages yet. The contact form on the site fills this.
            </p>
          )}
        </section>
        {areas.map((area) => (
          <section key={area.title}>
            <h2 className="pb-3 text-sm font-semibold">{area.title}</h2>
            <ul className={grid}>
              {area.resources.map(({ resource, total, updatedAt }) => (
                <Card
                  key={resource.slug}
                  href={`/content/${resource.slug}`}
                  title={resource.title}
                  note={`${countOf(total, resource.noun)}${updatedAt ? `, edited ${formatDate(updatedAt)}` : ""}`}
                  action={
                    <Button
                      asChild
                      variant="ghost"
                      className="size-11 sm:size-8"
                    >
                      <Link
                        href={`/content/${resource.slug}/new`}
                        aria-label={`Add ${resource.noun}`}
                        title={`Add ${resource.noun}`}
                      >
                        <PlusIcon />
                      </Link>
                    </Button>
                  }
                />
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2 className="pb-3 text-sm font-semibold">Settings</h2>
          <ul className={grid}>
            {settingForms.map(({ key, slug, title }) => {
              const updatedAt = saved.get(key);
              return (
                <Card
                  key={key}
                  href={`/settings/${slug}`}
                  title={title}
                  note={
                    updatedAt
                      ? `Edited ${formatDate(updatedAt)}`
                      : "Not saved yet"
                  }
                />
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
