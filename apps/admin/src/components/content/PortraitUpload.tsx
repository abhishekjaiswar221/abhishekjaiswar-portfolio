"use client";

/* Uploads the profile picture: cut to a square in the browser, along with the
   small square and round PNGs used as icons. */
import { uploadPortrait } from "@/lib/content/portrait-action";
import { ICON_EDGE, PORTRAIT_EDGE, prepareSquare } from "@/lib/prepare-image";
import { UploadButton } from "./UploadButton";

async function send(data: FormData) {
  const picture = data.get("file") as File;
  data.set("icon", await prepareSquare(picture, ICON_EDGE, "image/png"));
  data.set(
    "roundIcon",
    await prepareSquare(picture, ICON_EDGE, "image/png", { round: true }),
  );
  return uploadPortrait(data);
}

export function PortraitUpload({
  onUploaded,
}: {
  onUploaded: (path: string) => void;
}) {
  return (
    <UploadButton
      label="Upload"
      accept="image/*"
      prepare={(file) => prepareSquare(file, PORTRAIT_EDGE, "image/webp")}
      send={send}
      onUploaded={onUploaded}
    />
  );
}
