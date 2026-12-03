"use client";

/* A button that asks for a picture, uploads it and reports its address. */
import { UploadIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { uploadImage } from "@/lib/content/image-action";
import { prepareImage } from "@/lib/prepare-image";

export function ImageUpload({
  label,
  onUploaded,
}: {
  label: string;
  onUploaded: (path: string) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setProblem(null);
    try {
      const data = new FormData();
      let ready: File;
      try {
        ready = await prepareImage(file);
      } catch (error) {
        setProblem((error as Error).message);
        return;
      }
      data.set("file", ready);
      const result = await uploadImage(data);
      if ("path" in result) onUploaded(result.path);
      else setProblem(result.problem);
    } catch {
      setProblem("The upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-disabled={busy}
        onClick={() => !busy && picker.current?.click()}
        className="h-11 shrink-0 sm:h-9"
      >
        <UploadIcon />
        {busy ? "Uploading…" : label}
      </Button>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          /* so choosing the same file again counts */
          event.target.value = "";
          if (file) void upload(file);
        }}
      />
      {problem && (
        <p
          role="alert"
          className="text-destructive basis-full text-[0.8125rem]"
        >
          {problem}
        </p>
      )}
    </>
  );
}
