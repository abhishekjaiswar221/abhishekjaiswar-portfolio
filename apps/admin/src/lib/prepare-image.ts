/* Turns a chosen picture into the WebP the site uses, in the browser: no wider
   or taller than it needs to be, at quality 90. */
import { MAX_IMAGE_BYTES } from "@repo/storage/media";

const MAX_EDGE = 2400;
const QUALITY = 0.9;

export function fitWithin(width: number, height: number, edge = MAX_EDGE) {
  const scale = Math.min(1, edge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/* throws an Error whose message can be shown */
export async function prepareImage(file: File): Promise<File> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("That file can't be read as a picture.");
  });
  try {
    const size = fitWithin(picture.width, picture.height);
    /* a WebP that already fits is sent untouched, so it loses nothing */
    if (
      file.type === "image/webp" &&
      size.width === picture.width &&
      file.size <= MAX_IMAGE_BYTES
    ) {
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    context?.drawImage(picture, 0, 0, size.width, size.height);
    const made = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/webp", QUALITY),
    );
    /* some browsers hand back a PNG instead */
    if (!context || made?.type !== "image/webp") {
      throw new Error(
        "This browser can't make WebP images. Use Chrome, Edge or Firefox, or choose a .webp file.",
      );
    }
    if (made.size > MAX_IMAGE_BYTES) {
      throw new Error("That image is still over 5 MB. Use a smaller one.");
    }
    return new File([made], file.name, { type: made.type });
  } finally {
    picture.close();
  }
}
