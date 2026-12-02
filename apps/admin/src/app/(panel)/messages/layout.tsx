/* The inbox as a table. A message opens in a sidebar over it. */
import { EntryDrawer } from "@/components/content/EntryDrawer";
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
  const messages = await listMessages(getDb());
  const unread = messages.filter((message) => !message.readAt).length;

  return (
    <div data-wide>
      <PageHeader
        title="Messages"
        note={
          messages.length > 0
            ? `${countOf(messages.length, "message")}, ${unread} unread. Newest first.`
            : "From the contact form on the home page."
        }
      />
      <EntryDrawer listHref="/messages">{children}</EntryDrawer>
      {messages.length > 0 ? (
        <MessageList messages={messages} />
      ) : (
        <div className="border-input rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground text-sm">No messages yet.</p>
        </div>
      )}
    </div>
  );
}
