/* Checks and stores the profile picture with the PNG icons made from it. They
   share a name, which is how the settings schema finds the icons again. */
import type { Storage } from "@repo/storage";
import {
  isPng,
  isWebp,
  MAX_IMAGE_BYTES,
  MEDIA_PATH,
  mediaName,
  PORTRAIT_NAME,
} from "@repo/storage/media";
import type { Upload } from "./images";

async function bytesOf(file: unknown) {
  if (!(file instanceof File) || file.size > MAX_IMAGE_BYTES) return null;
  return new Uint8Array(await file.arrayBuffer());
}

export async function storePortrait(
  storage: Pick<Storage, "put"> | null,
  file: unknown,
  icon: unknown,
  roundIcon: unknown,
): Promise<Upload> {
  if (!storage) {
    return {
      problem:
        "Image storage is not set up. Add the R2 settings in apps/admin/.env.example.",
    };
  }
  const picture = await bytesOf(file);
  const small = await bytesOf(icon);
  const round = await bytesOf(roundIcon);
  if (
    !picture ||
    !small ||
    !round ||
    !isWebp(picture) ||
    !isPng(small) ||
    !isPng(round)
  ) {
    return { problem: "That picture could not be saved. Choose it again." };
  }
  const name = mediaName(PORTRAIT_NAME);
  try {
    /* the icons first, so the picture's address never points at missing ones */
    await storage.put(name.replace(/\.webp$/, ".png"), small);
    await storage.put(name.replace(/\.webp$/, "-round.png"), round);
    await storage.put(name, picture);
  } catch (error) {
    console.error("A profile picture could not be uploaded:", error);
    return { problem: "The upload failed. Try again." };
  }
  return { path: `${MEDIA_PATH}${name}` };
}
