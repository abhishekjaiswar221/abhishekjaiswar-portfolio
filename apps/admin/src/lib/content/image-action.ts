"use server";

import { storageFromEnv } from "@repo/storage";
import { requireAdmin } from "@/lib/auth/dal";
import { storeImage } from "./images";

export async function uploadImage(data: FormData) {
  await requireAdmin();
  return storeImage(storageFromEnv(), data.get("file"));
}
