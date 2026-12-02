import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Messages" };

/* the table is the layout's; this says what just happened to it */
export default async function MessagesPage({
  searchParams,
}: PageProps<"/messages">) {
  await requireAdmin();
  const { unread, deleted } = await searchParams;
  const status = unread
    ? "Marked as unread."
    : deleted
      ? "The message was deleted."
      : null;

  return (
    /* always here, so screen readers notice when the text arrives */
    <p role="status" className="not-empty:mb-3 text-sm font-medium">
      {status}
    </p>
  );
}
