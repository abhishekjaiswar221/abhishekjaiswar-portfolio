import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/content/PageHeader";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/auth/dal";
import { listMessages } from "@/lib/content/messages";
import { getDb } from "@/lib/db";
import { countOf, formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({
  searchParams,
}: PageProps<"/messages">) {
  await requireAdmin();
  const messages = await listMessages(getDb());
  const unread = messages.filter((message) => !message.readAt).length;
  const { unread: kept, deleted } = await searchParams;
  const status = kept
    ? "Marked as unread."
    : deleted
      ? "The message was deleted."
      : null;

  return (
    <>
      <PageHeader
        title="Messages"
        note={
          messages.length > 0
            ? `${countOf(messages.length, "message")}, ${unread} unread. Newest first.`
            : "From the contact form on the home page."
        }
      />
      {/* always here, so screen readers notice when the text arrives */}
      <p role="status" className="not-empty:mb-3 text-sm font-medium">
        {status}
      </p>
      {messages.length > 0 ? (
        <ul className="divide-y border-y">
          {messages.map((message) => (
            <li key={message.id}>
              <Link
                href={`/messages/${message.id}`}
                className="group flex min-h-16 flex-col justify-center rounded-sm py-2"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={`min-w-0 truncate text-[0.9375rem] underline-offset-4 group-hover:underline ${message.readAt ? "" : "font-semibold"}`}
                  >
                    {message.name}
                  </span>
                  <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
                    {formatDate(message.createdAt)}
                  </span>
                </span>
                <span className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground wrap-anywhere line-clamp-1 min-w-0 text-sm">
                    {message.project}
                  </span>
                  {!message.readAt && <Badge variant="outline">unread</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border-input rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground text-sm">No messages yet.</p>
        </div>
      )}
    </>
  );
}
