"use server";

/* Anyone can POST to a server action, so each one checks who is asking and
   treats the id as untrusted. */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { parseId } from "./form";
import { deleteMessage, markRead, markUnread } from "./messages";

async function change(id: number, apply: typeof markRead) {
  await requireAdmin();
  const rowId = parseId(id);
  if (rowId !== null) await apply(getDb(), rowId);
  /* the unread count is on every screen */
  revalidatePath("/", "layout");
}

export async function openMessage(id: number) {
  await change(id, markRead);
}

/* back to the list: staying would open it again */
export async function keepUnread(id: number) {
  await change(id, markUnread);
  redirect("/messages?unread=1");
}

export async function removeMessage(id: number) {
  await change(id, deleteMessage);
  redirect("/messages?deleted=1");
}
