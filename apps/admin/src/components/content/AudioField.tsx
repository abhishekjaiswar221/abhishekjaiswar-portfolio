"use client";

/* A track's address, typed or filled in by an upload, with a player under it. */
import { MAX_AUDIO_BYTES, MEDIA_PATH } from "@repo/storage/media";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadAudio } from "@/lib/content/audio-action";
import { UploadButton } from "./UploadButton";

const canPlay = (address: string) =>
  address.startsWith(MEDIA_PATH) || address.startsWith("https://");

/* checked before sending: a file over the limit would only fail without a
   reason */
async function small(file: File) {
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error("That file is over 15 MB. Use a smaller one.");
  }
  return file;
}

export function AudioField({
  value,
  ...shared
}: {
  value: string;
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
        <UploadButton
          label="Upload MP3"
          accept="audio/mpeg,.mp3"
          prepare={small}
          send={uploadAudio}
          onUploaded={fill}
        />
        {address && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => fill("")}
            className="h-11 sm:h-9"
          >
            Remove
          </Button>
        )}
      </div>
      {canPlay(address) && (
        <audio
          src={address}
          controls
          preload="none"
          aria-label="The track at this address"
          className="w-full"
        />
      )}
    </div>
  );
}
