"use client";

/* A short message in the corner. Good news leaves by itself; a problem stays
   until it is closed. */
import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const SHOWN_MS = 5000;

export function Toast({
  message,
  stays = false,
}: {
  message: string | null;
  stays?: boolean;
}) {
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    /* filled after the live region is on the page, so it gets announced */
    const show = setTimeout(() => setShown(message), 50);
    const hide =
      message && !stays
        ? setTimeout(() => setShown(null), SHOWN_MS)
        : undefined;
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [message, stays]);

  return (
    <div
      role="status"
      className="z-60 pointer-events-none fixed inset-x-4 bottom-4 flex justify-end"
    >
      {shown && (
        <div className="bg-popover text-popover-foreground animate-in fade-in-0 slide-in-from-bottom-2 pointer-events-auto flex max-w-sm items-start gap-2 rounded-lg border py-2 pl-4 pr-2 shadow-lg">
          <p className="min-w-0 break-words py-1 text-sm font-medium">
            {shown}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss"
            onClick={() => setShown(null)}
          >
            <XIcon />
          </Button>
        </div>
      )}
    </div>
  );
}
