/* Names and limits for uploaded images and music. Nothing here talks to R2, so browser
   code can use it. */
export const MEDIA_PATH = "/media/";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

/* one flat name, so a request can never reach anything else in the bucket */
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|mp3)$/;
/* the only PNGs: the icons made from the profile picture. `portrait` is what
   uploads were called before there was a round one. */
const ICON_NAME = /^(?:portrait|avatar)-[a-z0-9]+(?:-round)?\.png$/;

export const isMediaName = (name: string) =>
  name.length <= 120 && (NAME.test(name) || ICON_NAME.test(name));

export const isIconName = (name: string) => ICON_NAME.test(name);

/* by the file's own first bytes, whatever it is called */
export function isWebp(bytes: Uint8Array) {
  const text = (from: number) =>
    String.fromCharCode(...bytes.subarray(from, from + 4));
  return bytes.length > 12 && text(0) === "RIFF" && text(8) === "WEBP";
}

/* only the icons made from the profile picture are PNGs */
export function isPng(bytes: Uint8Array) {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return bytes.length > 12 && signature.every((byte, i) => bytes[i] === byte);
}

/* what an uploaded profile picture's name starts with. Its icons share the name:
   a square .png for home screens and a -round.png for the tab. */
export const PORTRAIT_NAME = "avatar";

/* an MP3 opens with its tags, or straight away with a frame of sound */
export function isMp3(bytes: Uint8Array) {
  if (bytes.length <= 12) return false;
  const tagged = String.fromCharCode(...bytes.subarray(0, 3)) === "ID3";
  /* eleven set bits, then the two that say "layer III" */
  return tagged || (bytes[0] === 0xff && (bytes[1]! & 0xe6) === 0xe2);
}

export const mediaType = (name: string) => {
  if (name.endsWith(".mp3")) return "audio/mpeg";
  return name.endsWith(".png") ? "image/png" : "image/webp";
};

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
