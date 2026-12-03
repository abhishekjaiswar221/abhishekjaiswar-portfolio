"use server";

import { storageFromEnv } from "@repo/storage";
import { requireAdmin } from "@/lib/auth/dal";
import { storeAudio } from "./audio";

export async function uploadAudio(data: FormData) {
  await requireAdmin();
  return storeAudio(storageFromEnv(), data.get("file"));
}
