"use client";

import { cn } from "cn";
import { Switch as SwitchPrimitive } from "radix-ui";
import * as React from "react";

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "focus-visible:ring-ring/50 focus-visible:ring-3 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent outline-none transition-colors after:absolute after:-inset-x-2 after:-inset-y-3 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="bg-background dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground data-checked:translate-x-4 data-unchecked:translate-x-0 pointer-events-none block size-4 rounded-full shadow-sm transition-transform"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
