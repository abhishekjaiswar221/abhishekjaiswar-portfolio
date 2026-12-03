"use client";

/* Markdown with a live preview: side by side on wide screens, one at a time on
   narrow ones. */
import { useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "./ImageUpload";
import { MarkdownPreview } from "./MarkdownPreview";

const views = [
  { id: "write", label: "Write" },
  { id: "preview", label: "Preview" },
] as const;

const pane = "h-[65vh] min-h-80";

export function MarkdownField({
  value,
  attempt,
  ...shared
}: {
  value: string;
  /* changes each time the form comes back from the server */
  attempt: unknown;
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}) {
  const [source, setSource] = useState(value);
  const latest = useDeferredValue(source);
  const [view, setView] = useState<(typeof views)[number]["id"]>("write");

  /* a rejected body must be on screen before the form focuses it */
  const [seen, setSeen] = useState(attempt);
  if (attempt !== seen) {
    setSeen(attempt);
    if (shared["aria-invalid"]) setView("write");
  }

  /* puts the image where the cursor is, with its description selected */
  const insert = (path: string) => {
    const field = document.getElementById(shared.id);
    if (!(field instanceof HTMLTextAreaElement)) return;
    const words = "describe the picture";
    const at = field.selectionEnd;
    const gap = at > 0 && field.value[at - 1] !== "\n" ? "\n\n" : "";
    field.setRangeText(`${gap}![${words}](${path})\n`, at, at, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    setView("write");
    /* after the textarea is back on screen */
    requestAnimationFrame(() => {
      field.focus();
      const from = at + gap.length + 2;
      field.setSelectionRange(from, from + words.length);
    });
  };

  return (
    <div data-wide className="space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        {views.map(({ id, label }) => (
          <Button
            key={id}
            type="button"
            variant={view === id ? "secondary" : "ghost"}
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="h-11 sm:h-8 xl:hidden"
          >
            {label}
          </Button>
        ))}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <ImageUpload label="Add image" onUploaded={insert} />
        </div>
      </div>
      <div className="xl:grid xl:grid-cols-2 xl:gap-4">
        <Textarea
          {...shared}
          defaultValue={value}
          onChange={(event) => setSource(event.target.value)}
          className={`${pane} field-sizing-fixed resize-none font-mono leading-relaxed ${view === "write" ? "" : "max-xl:hidden"}`}
        />
        <section
          aria-label="Preview"
          tabIndex={0}
          className={`${pane} overflow-auto rounded-lg border px-4 py-3 ${view === "preview" ? "" : "max-xl:hidden"}`}
        >
          <MarkdownPreview source={latest} />
        </section>
      </div>
    </div>
  );
}
