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
import { Toast } from "./Toast";
import { useSaveKeys } from "./useSaveKeys";

export function EntryForm({
  fields,
  values,
  action,
  cancelHref,
  submitLabel,
  wide = false,
}: {
  fields: readonly Field[];
  values: FormValues;
  action: (state: FormState, data: FormData) => Promise<FormState>;
  /* leave out where there is nowhere to go back to */
  cancelHref?: string;
  submitLabel: string;
  /* on a whole page, short fields sit side by side where there is room */
  wide?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);
  /* "Saved." stops being true once something is changed */
  const [changed, setChanged] = useState<FormState>();
  const notice = pending || changed === state ? null : state.notice;

  const unsaved = useSaveKeys(form, state);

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
      onInput={() => {
        unsaved.touch();
        setChanged(state);
      }}
      /* a checkbox or switch that is not a native one sends no input event */
      onClick={(event) => {
        const tick = '[role="checkbox"], [role="switch"]';
        if ((event.target as Element).closest(tick)) {
          unsaved.touch();
          setChanged(state);
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        unsaved.sent();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={
        wide ? "flex flex-wrap items-start gap-x-6 gap-y-5" : "space-y-5"
      }
    >
      {fields.map((field) => (
        <FieldControl
          key={field.name}
          field={field}
          value={state.values?.[field.name] ?? values[field.name] ?? ""}
          attempt={state}
          wide={wide}
        />
      ))}
      <div className={`space-y-3 pt-1 ${wide ? "basis-full" : ""}`}>
        {problem && (
          <p role="alert" className="text-destructive text-sm font-medium">
            {problem}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button
            type="submit"
            aria-disabled={pending}
            aria-keyshortcuts="Control+S Meta+S"
            title="Ctrl+S or ⌘S"
            className="h-11 sm:h-9"
          >
            {pending ? "Saving…" : submitLabel}
          </Button>
          {cancelHref && (
            <Button asChild variant="ghost" className="h-11 sm:h-9">
              <Link href={cancelHref} scroll={false}>
                Cancel
              </Link>
            </Button>
          )}
        </div>
      </div>
      <Toast message={notice ?? null} stays={notice !== "Saved."} />
    </form>
  );
}
