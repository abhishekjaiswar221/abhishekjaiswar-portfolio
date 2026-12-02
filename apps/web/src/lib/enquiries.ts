/* Saves an enquiry from the contact form, where the admin's inbox reads it.
   Takes the database, so tests can pass a throwaway one. */
import { contactMessages, type Database } from "@repo/db";
import { gt } from "drizzle-orm";
import type { ContactValues } from "./contact";

const WINDOW_MS = 60 * 60 * 1000;
/* in one window, from one address and from everyone together */
export const PER_ADDRESS = 3;
export const IN_TOTAL = 30;

/* "repeat" is the same message sent again: it is already in the inbox */
export type SaveOutcome = "saved" | "repeat" | "limited";

export async function saveEnquiry(
  db: Database,
  values: ContactValues,
  now = new Date(),
): Promise<SaveOutcome> {
  const t = contactMessages;
  const recent = await db
    .select({ email: t.email, project: t.project })
    .from(t)
    .where(gt(t.createdAt, new Date(now.getTime() - WINDOW_MS)));
  const address = values.email.toLowerCase();
  const theirs = recent.filter((row) => row.email.toLowerCase() === address);
  if (theirs.some((row) => row.project === values.project)) return "repeat";
  if (theirs.length >= PER_ADDRESS || recent.length >= IN_TOTAL) {
    return "limited";
  }
  await db.insert(t).values({ ...values, createdAt: now });
  return "saved";
}
