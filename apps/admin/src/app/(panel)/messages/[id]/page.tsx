import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteEntry } from "@/components/content/DeleteEntry";
import { PageHeader } from "@/components/content/PageHeader";
import { PendingButton } from "@/components/content/PendingButton";
import { MarkRead } from "@/components/messages/MarkRead";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/dal";
import { parseId } from "@/lib/content/form";
import { keepUnread, removeMessage } from "@/lib/content/message-actions";
import { getMessage, replyHref } from "@/lib/content/messages";
import { getDb } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({
  params,
}: PageProps<"/messages/[id]">) {
  await requireAdmin();
  const id = parseId((await params).id);
  const message = id === null ? null : await getMessage(getDb(), id);
  if (!message) notFound();

  return (
    <>
      <PageHeader
        title={message.name}
        note={`Received ${formatDateTime(message.createdAt)}`}
        back={{ href: "/messages", label: "Messages" }}
      />
      {!message.readAt && <MarkRead key={message.id} id={message.id} />}
      <div className="max-w-2xl">
        <p className="wrap-anywhere pb-3 text-sm">{message.email}</p>
        <p className="wrap-anywhere whitespace-pre-wrap border-y py-4 text-[0.9375rem] leading-relaxed">
          {message.project}
        </p>
        <div className="flex flex-wrap gap-2 pt-5">
          <Button asChild className="h-11 sm:h-9">
            <a href={replyHref(message.email)}>Reply by email</a>
          </Button>
          <form action={keepUnread.bind(null, message.id)}>
            <PendingButton variant="ghost" className="h-11 sm:h-9">
              Mark as unread
            </PendingButton>
          </form>
        </div>
      </div>
      <div className="mt-12 border-t pt-5">
        <DeleteEntry
          noun="message"
          title={message.name}
          heading={`Delete the message from ${message.name}?`}
          action={removeMessage.bind(null, message.id)}
        />
      </div>
    </>
  );
}
