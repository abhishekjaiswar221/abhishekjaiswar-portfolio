/* Checks an uploaded track and puts it in storage. */
import type { Storage } from "@repo/storage";
import {
  isMp3,
  MAX_AUDIO_BYTES,
  MEDIA_PATH,
  mediaName,
} from "@repo/storage/media";
import type { Upload } from "./images";

export async function storeAudio(
  storage: Pick<Storage, "put"> | null,
  file: unknown,
): Promise<Upload> {
  if (!storage) {
    return {
      problem:
        "File storage is not set up. Add the R2 settings in apps/admin/.env.example.",
    };
  }
  if (!(file instanceof File)) return { problem: "Choose an MP3 file." };
  if (file.size > MAX_AUDIO_BYTES) {
    return { problem: "That file is over 15 MB. Use a smaller one." };
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isMp3(bytes)) return { problem: "Only MP3 files can be saved." };
  const name = mediaName(file.name, undefined, "mp3");
  try {
    await storage.put(name, bytes);
  } catch (error) {
    console.error("A track could not be uploaded:", error);
    return { problem: "The upload failed. Try again." };
  }
  return { path: `${MEDIA_PATH}${name}` };
}
