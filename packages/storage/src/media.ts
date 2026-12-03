/* Names and limits for uploaded images. Nothing here talks to R2, so browser
   code can use it. */
export const MEDIA_PATH = "/media/";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/* one flat name, so a request can never reach anything else in the bucket */
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;

export const isMediaName = (name: string) =>
  name.length <= 120 && NAME.test(name);

/* by the file's own first bytes, whatever it is called */
export function isWebp(bytes: Uint8Array) {
  const text = (from: number) =>
    String.fromCharCode(...bytes.subarray(from, from + 4));
  return bytes.length > 12 && text(0) === "RIFF" && text(8) === "WEBP";
}

/* readable, and never the same twice, so a copy in a cache can't go stale */
export function mediaName(
  original: string,
  unique: string = crypto.randomUUID(),
) {
  const words = original
    .replace(/\.[^.]*$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  return `${words || "image"}-${unique.replaceAll("-", "").slice(0, 10)}.webp`;
}
