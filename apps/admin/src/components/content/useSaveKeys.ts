/* Ctrl+S or ⌘S saves the form, and leaving the page with changes that were not
   saved asks first. */
import { type RefObject, useEffect, useRef } from "react";
import type { FormState } from "@/lib/content/fields";

export function useSaveKeys(
  form: RefObject<HTMLFormElement | null>,
  state: FormState,
) {
  /* how many changes were made, and how many of them were sent and kept */
  const made = useRef(0);
  const sent = useRef(0);
  const kept = useRef(0);

  useEffect(() => {
    if (state.notice) kept.current = sent.current;
  }, [state]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey)
        return;
      if (event.key.toLowerCase() !== "s") return;
      /* instead of the browser saving the page */
      event.preventDefault();
      /* a question on top of the form gets answered first */
      if (event.repeat || document.querySelector('[role="alertdialog"]'))
        return;
      form.current?.requestSubmit();
    };
    const onLeave = (event: BeforeUnloadEvent) => {
      if (made.current > kept.current) event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [form]);

  return {
    touch: () => {
      made.current += 1;
    },
    sent: () => {
      sent.current = made.current;
    },
  };
}
