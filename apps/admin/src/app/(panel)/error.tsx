"use client";

import { Button } from "@/components/ui/button";

export default function PanelError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="border-destructive/40 flex flex-col items-start gap-3 rounded-lg border p-6"
    >
      <h1 className="text-lg font-semibold">This did not load</h1>
      <p className="text-muted-foreground text-sm">
        The database may be waking up or out of reach. Try again.
      </p>
      <Button className="h-11 sm:h-9" onClick={() => retry()}>
        Retry
      </Button>
    </div>
  );
}
