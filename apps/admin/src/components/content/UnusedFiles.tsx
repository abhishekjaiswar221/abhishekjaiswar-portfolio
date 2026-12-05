"use client";

/* The uploads nothing uses: pick some, confirm, and they leave the bucket */
import { MEDIA_PATH, mediaType } from "@repo/storage/media";
import { MusicIcon } from "lucide-react";
import { useActionState, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { removeFiles, type Cleared } from "@/lib/content/file-actions";
import { countOf } from "@/lib/format";
import { PendingButton } from "./PendingButton";
import { Toast } from "./Toast";

export type FileRow = { name: string; detail: string };

export function UnusedFiles({ files }: { files: FileRow[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const [result, action] = useActionState(
    async (previous: (Cleared & { turn: number }) | null, data: FormData) => {
      const cleared = await removeFiles(data);
      setAsking(false);
      setPicked([]);
      /* a new turn shows the message again, even when it reads the same */
      return { ...cleared, turn: (previous?.turn ?? 0) + 1 };
    },
    null,
  );

  /* what was ticked may have left the list since */
  const chosen = files.filter((file) => picked.includes(file.name));
  const all = files.length > 0 && chosen.length === files.length;
  const label = chosen.length
    ? `Delete ${countOf(chosen.length, "file")}`
    : "Delete files";

  return (
    <>
      {files.length === 0 ? (
        <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm">
          There is nothing to clear out.
        </p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <label className="flex min-h-11 items-center gap-3 px-3 text-sm font-medium sm:min-h-9">
              <Checkbox
                checked={all ? true : chosen.length ? "indeterminate" : false}
                onCheckedChange={() =>
                  setPicked(all ? [] : files.map((file) => file.name))
                }
              />
              Select all
            </label>
            <AlertDialog open={asking} onOpenChange={setAsking}>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={!chosen.length}
                  className="h-11 sm:h-9"
                >
                  {label}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{label}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {chosen.length === 1 ? "It is" : "They are"} removed from
                    storage. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="h-11 sm:h-9">
                    Keep {chosen.length === 1 ? "it" : "them"}
                  </AlertDialogCancel>
                  <form action={action} className="contents">
                    {chosen.map((file) => (
                      <input
                        key={file.name}
                        type="hidden"
                        name="file"
                        value={file.name}
                      />
                    ))}
                    <PendingButton
                      variant="destructive"
                      pendingLabel="Deleting…"
                      className="h-11 sm:h-9"
                    >
                      {label}
                    </PendingButton>
                  </form>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <ul className="divide-y rounded-lg border">
            {files.map((file) => {
              const address = `${MEDIA_PATH}${file.name}`;
              return (
                <li
                  key={file.name}
                  className="flex items-center gap-3 px-3 py-2"
                >
                  <Checkbox
                    aria-label={`Select ${file.name}`}
                    checked={picked.includes(file.name)}
                    onCheckedChange={(on) =>
                      setPicked((before) =>
                        on === true
                          ? [...before, file.name]
                          : before.filter((name) => name !== file.name),
                      )
                    }
                  />
                  <a
                    href={address}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${file.name}`}
                    className="bg-muted flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border"
                  >
                    {mediaType(file.name).startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={address}
                        alt=""
                        loading="lazy"
                        className="size-full object-contain"
                      />
                    ) : (
                      <MusicIcon aria-hidden="true" className="size-5" />
                    )}
                  </a>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-muted-foreground text-sm tabular-nums">
                      {file.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Toast
        key={result?.turn ?? 0}
        message={result?.message ?? null}
        stays={result?.problem}
      />
    </>
  );
}
