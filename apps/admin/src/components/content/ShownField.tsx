"use client";

/* A switch in a form, saying in words which way it is set */
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

export function ShownField({
  defaultShown,
  ...props
}: Omit<React.ComponentProps<typeof Switch>, "defaultChecked"> & {
  defaultShown: boolean;
}) {
  const [shown, setShown] = useState(defaultShown);

  return (
    <div className="flex min-h-11 items-center gap-2.5 sm:min-h-9">
      <Switch {...props} checked={shown} onCheckedChange={setShown} />
      {/* the switch already says this to a screen reader */}
      <span
        aria-hidden="true"
        className={`text-sm ${shown ? "" : "text-muted-foreground"}`}
      >
        {shown ? "Shown" : "Hidden"}
      </span>
    </div>
  );
}
