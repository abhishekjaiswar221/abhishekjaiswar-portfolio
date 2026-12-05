"use client";

/* Uploads the profile picture: cut to a square in the browser, along with the
   small PNG the site uses as its icon. */
import { uploadPortrait } from "@/lib/content/portrait-action";
import { ICON_EDGE, PORTRAIT_EDGE, prepareSquare } from "@/lib/prepare-image";
import { UploadButton } from "./UploadButton";

async function send(data: FormData) {
  const picture = data.get("file") as File;
  data.set("icon", await prepareSquare(picture, ICON_EDGE, "image/png"));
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
