"use server";

import { storageFromEnv } from "@repo/storage";
import { requireAdmin } from "@/lib/auth/dal";
import { storePortrait } from "./portrait";

export async function uploadPortrait(data: FormData) {
  await requireAdmin();
  return storePortrait(
    storageFromEnv(),
    data.get("file"),
    data.get("icon"),
    data.get("roundIcon"),
  );
}
