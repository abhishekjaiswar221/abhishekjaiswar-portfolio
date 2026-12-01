/* Messages from the contact form. Callers check who is asking. */
import { contactMessages, type Database } from "@repo/db";
import { and, count, desc, eq, isNull } from "drizzle-orm";

export const listMessages = (db: Database) =>
  db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt), desc(contactMessages.id));

export async function getMessage(db: Database, id: number) {
  const [row] = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, id));
  return row ?? null;
}

export async function countMessages(db: Database) {
  const [row] = await db
    .select({
      total: count(),
      /* count() of a column leaves out its nulls */
      read: count(contactMessages.readAt),
    })
    .from(contactMessages);
  return { total: row!.total, unread: row!.total - row!.read };
}

/* keeps the time it was first opened */
export async function markRead(db: Database, id: number) {
  await db
    .update(contactMessages)
    .set({ readAt: new Date() })
    .where(and(eq(contactMessages.id, id), isNull(contactMessages.readAt)));
}

export async function markUnread(db: Database, id: number) {
  await db
    .update(contactMessages)
    .set({ readAt: null })
    .where(eq(contactMessages.id, id));
}

export async function deleteMessage(db: Database, id: number) {
  await db.delete(contactMessages).where(eq(contactMessages.id, id));
}

/* the address came from a stranger: encoded, it cannot add headers such as bcc */
export const replyHref = (email: string) =>
  `mailto:${encodeURIComponent(email).replaceAll("%40", "@")}?subject=${encodeURIComponent("Your project")}`;
