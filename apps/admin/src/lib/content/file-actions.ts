"use server";

/* Anyone can POST to a server action, so this checks who is asking and trusts
   none of the names it is sent: only files that are unused now are deleted. */
import { storageFromEnv } from "@repo/storage";
import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { countOf } from "@/lib/format";
import { deleteUnused } from "./files";

export type Cleared = { message: string; problem: boolean };

export async function removeFiles(data: FormData): Promise<Cleared> {
  await requireAdmin();
  const storage = storageFromEnv();
  if (!storage) {
    return { message: "Image storage is not set up.", problem: true };
  }
  const chosen = data.getAll("file").filter((name) => typeof name === "string");

  let result;
  try {
    result = await deleteUnused(storage, getDb(), chosen);
  } catch (error) {
    console.error("The unused files could not be checked:", error);
    return {
      message: "The files couldn't be checked, so nothing was deleted.",
      problem: true,
    };
  }
  refresh();

  const { deleted, failed, kept } = result;
  const parts = [`Deleted ${countOf(deleted, "file")}.`];
  if (failed) parts.push(`${countOf(failed, "file")} could not be deleted.`);
  if (kept) parts.push(`${countOf(kept, "file")} now in use or gone.`);
  return { message: parts.join(" "), problem: failed > 0 };
}
