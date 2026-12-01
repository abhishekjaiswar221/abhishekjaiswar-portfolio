"use client";

/* A submit button that ignores presses while its form is working. It stays
   focusable, so a keyboard user keeps their place. */
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function PendingButton({
  unavailable = false,
  pendingLabel,
  children,
  className = "",
  ...props
}: React.ComponentProps<typeof Button> & {
  unavailable?: boolean;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  const blocked = pending || unavailable;

  return (
    <Button
      {...props}
      type="submit"
      aria-disabled={blocked || undefined}
      onClick={(event) => {
        if (blocked) event.preventDefault();
      }}
      className={`aria-disabled:cursor-default aria-disabled:opacity-40 ${className}`}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
