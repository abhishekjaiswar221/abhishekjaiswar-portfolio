"use client";

/* The form for any resource or setting. Submitting by hand keeps what was
   typed: React would otherwise reset the fields after the action. */
import Link from "next/link";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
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
  /* leave out where there is nowhere to go back to */
  cancelHref?: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);
  /* "Saved." stops being true once something is changed */
  const [changed, setChanged] = useState<FormState>();
  const notice = pending || changed === state ? null : state.notice;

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
      onInput={() => setChanged(state)}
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
          attempt={state}
        />
      ))}
      <div className="space-y-3 pt-1">
        {problem && (
          <p role="alert" className="text-destructive text-sm font-medium">
            {problem}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button type="submit" aria-disabled={pending} className="h-11 sm:h-9">
            {pending ? "Saving…" : submitLabel}
          </Button>
          {cancelHref && (
            <Button asChild variant="ghost" className="h-11 sm:h-9">
              <Link href={cancelHref} scroll={false}>
                Cancel
              </Link>
            </Button>
          )}
          {/* always here, so screen readers notice when the text arrives */}
          <p role="status" className="text-sm font-medium">
            {notice}
          </p>
        </div>
      </div>
    </form>
  );
}
