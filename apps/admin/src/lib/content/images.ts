/* Checks an uploaded image and puts it in storage. The browser has already made
   it a WebP, but what arrives is checked again. */
import type { Storage } from "@repo/storage";
import {
  isWebp,
  MAX_IMAGE_BYTES,
  MEDIA_PATH,
  mediaName,
} from "@repo/storage/media";

export type Upload = { path: string } | { problem: string };

export async function storeImage(
  storage: Pick<Storage, "put"> | null,
  file: unknown,
): Promise<Upload> {
  if (!storage) {
    return {
      problem:
        "Image storage is not set up. Add the R2 settings in apps/admin/.env.example.",
    };
  }
  if (!(file instanceof File)) return { problem: "Choose an image." };
  if (file.size > MAX_IMAGE_BYTES) {
    return { problem: "That image is over 5 MB. Use a smaller one." };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isWebp(bytes)) return { problem: "Only WebP images can be saved." };
  const name = mediaName(file.name);
  try {
    await storage.put(name, bytes);
  } catch (error) {
    console.error("An image could not be uploaded:", error);
    return { problem: "The upload failed. Try again." };
  }
  return { path: `${MEDIA_PATH}${name}` };
}
