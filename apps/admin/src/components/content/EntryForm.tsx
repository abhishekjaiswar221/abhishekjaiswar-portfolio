"use client";

/* The form for any resource. Submitting by hand keeps what was typed: React
   would otherwise reset the fields after the action. */
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { Field, FormState, FormValues } from "@/lib/content/fields";
import { FieldControl } from "./FieldControl";

export function EntryForm({
  fields,
  values,
  action,
  cancelHref,
  submitLabel,
}: {
  fields: readonly Field[];
  values: FormValues;
  action: (state: FormState, data: FormData) => Promise<FormState>;
  cancelHref: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const problem =
    state.message ??
    (state.errors ? "Not saved. Check the marked fields." : null);

  return (
    <form
      ref={form}
      action={formAction}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="space-y-5"
    >
      {fields.map((field) => (
        <FieldControl
          key={field.name}
          field={field}
          value={state.values?.[field.name] ?? values[field.name] ?? ""}
          error={state.errors?.[field.name]}
        />
      ))}
      <div className="space-y-3 pt-1">
        {problem && (
          <p role="alert" className="text-destructive text-sm font-medium">
            {problem}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" aria-disabled={pending} className="h-11 sm:h-9">
            {pending ? "Saving…" : submitLabel}
          </Button>
          <Button asChild variant="ghost" className="h-11 sm:h-9">
            <Link href={cancelHref}>Cancel</Link>
          </Button>
        </div>
      </div>
    </form>
  );
}
