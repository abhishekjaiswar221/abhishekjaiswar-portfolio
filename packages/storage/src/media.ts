/* Names and limits for uploaded images and music. Nothing here talks to R2, so browser
   code can use it. */
export const MEDIA_PATH = "/media/";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

/* one flat name, so a request can never reach anything else in the bucket */
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|mp3)$/;

export const isMediaName = (name: string) =>
  name.length <= 120 && NAME.test(name);

/* by the file's own first bytes, whatever it is called */
export function isWebp(bytes: Uint8Array) {
  const text = (from: number) =>
    String.fromCharCode(...bytes.subarray(from, from + 4));
  return bytes.length > 12 && text(0) === "RIFF" && text(8) === "WEBP";
}

/* an MP3 opens with its tags, or straight away with a frame of sound */
export function isMp3(bytes: Uint8Array) {
  if (bytes.length <= 12) return false;
  const tagged = String.fromCharCode(...bytes.subarray(0, 3)) === "ID3";
  /* eleven set bits, then the two that say "layer III" */
  return tagged || (bytes[0] === 0xff && (bytes[1]! & 0xe6) === 0xe2);
}

export const mediaType = (name: string) =>
  name.endsWith(".mp3") ? "audio/mpeg" : "image/webp";

/* readable, and never the same twice, so a copy in a cache can't go stale */
export function mediaName(
  original: string,
  unique: string = crypto.randomUUID(),
  extension: "webp" | "mp3" = "webp",
) {
  const words = original
    .replace(/\.[^.]*$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  const id = unique.replaceAll("-", "").slice(0, 10);
  const fallback = extension === "mp3" ? "track" : "image";
  return `${words || fallback}-${id}.${extension}`;
}
