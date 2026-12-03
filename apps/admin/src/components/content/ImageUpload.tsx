"use client";

import { uploadImage } from "@/lib/content/image-action";
import { prepareImage } from "@/lib/prepare-image";
import { UploadButton } from "./UploadButton";

export function ImageUpload({
  label,
  onUploaded,
}: {
  label: string;
  onUploaded: (path: string) => void;
}) {
  return (
    <UploadButton
      label={label}
      accept="image/*"
      prepare={prepareImage}
      send={uploadImage}
      onUploaded={onUploaded}
    />
  );
}
