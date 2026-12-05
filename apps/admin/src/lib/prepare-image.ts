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

export const PORTRAIT_EDGE = 800;
export const ICON_EDGE = 192;

/* the largest square in the middle of a picture */
export function middleSquare(width: number, height: number) {
  const side = Math.min(width, height);
  return {
    x: Math.floor((width - side) / 2),
    y: Math.floor((height - side) / 2),
    side,
  };
}

/* The middle of a picture as a square of the given type. A WebP is never made
   larger than its source; an icon is always the size asked for. `round` leaves
   the corners clear, which only a PNG here is asked to do. Throws an Error
   whose message can be shown. */
export async function prepareSquare(
  file: File,
  edge: number,
  type: "image/webp" | "image/png",
  { round = false } = {},
): Promise<File> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new Error("That file can't be read as a picture.");
  });
  try {
    const from = middleSquare(picture.width, picture.height);
    const size = type === "image/webp" ? Math.min(edge, from.side) : edge;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (round && context) {
      context.beginPath();
      context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      context.clip();
    }
    context?.drawImage(
      picture,
      from.x,
      from.y,
      from.side,
      from.side,
      0,
      0,
      size,
      size,
    );
    const made = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, type, QUALITY),
    );
    if (!context || made?.type !== type) {
      throw new Error(
        "This browser can't make that image. Use Chrome, Edge or Firefox.",
      );
    }
    return new File([made], file.name, { type });
  } finally {
    picture.close();
  }
}
