/* The inbox as a table. A message opens in a sidebar over it. */
import { Suspense } from "react";
import { EntryDrawer } from "@/components/content/EntryDrawer";
import { ListSkeleton } from "@/components/content/ListSkeleton";
import { PageHeader } from "@/components/content/PageHeader";
import { MessageList } from "@/components/messages/MessageList";
import { requireAdmin } from "@/lib/auth/dal";
import { listMessages } from "@/lib/content/messages";
import { getDb } from "@/lib/db";
import { countOf } from "@/lib/format";

export default async function MessagesLayout({
  children,
}: LayoutProps<"/messages">) {
  await requireAdmin();

  return (
    <>
      <EntryDrawer listHref="/messages">{children}</EntryDrawer>
      <Suspense fallback={<ListSkeleton />}>
        <Inbox />
      </Suspense>
    </>
  );
}

async function Inbox() {
  const messages = await listMessages(getDb());
  const unread = messages.filter((message) => !message.readAt).length;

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
      {messages.length > 0 ? (
        <MessageList messages={messages} />
      ) : (
        <div className="border-input rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground text-sm">No messages yet.</p>
        </div>
      )}
    </>
  );
}
