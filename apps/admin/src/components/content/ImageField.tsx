"use client";

/* An image's address, typed or filled in by an upload, with the picture under
   it. */
import { MEDIA_PATH } from "@repo/storage/media";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "./ImageUpload";
import { PortraitUpload } from "./PortraitUpload";

/* other paths are files of the site, which the admin does not have */
const canShow = (address: string) =>
  address.startsWith(MEDIA_PATH) || address.startsWith("https://");

export function ImageField({
  value,
  portrait = false,
  ...shared
}: {
  value: string;
  /* the profile picture, which is uploaded its own way */
  portrait?: boolean;
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [address, setAddress] = useState(value);

  const fill = (path: string) => {
    const field = input.current;
    if (!field) return;
    field.value = path;
    /* tells the form something changed */
    field.dispatchEvent(new Event("input", { bubbles: true }));
    setAddress(path);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          {...shared}
          ref={input}
          defaultValue={value}
          onInput={(event) => setAddress(event.currentTarget.value)}
          autoCapitalize="none"
          spellCheck={false}
          className="h-11 min-w-52 flex-1 sm:h-9"
        />
        {portrait ? (
          <PortraitUpload onUploaded={fill} />
        ) : (
          <ImageUpload label="Upload" onUploaded={fill} />
        )}
      </div>
      {canShow(address) && (
        /* any host that was typed, so next/image cannot be used */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={address}
          alt="The image at this address"
          className="max-h-40 max-w-full rounded-md border object-contain"
        />
      )}
    </div>
  );
}
