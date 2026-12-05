"use client";

/* Whether one entry shows on the site. It flips at once, then is saved. */
import { useOptimistic, useState, useTransition } from "react";
import { Switch } from "@/components/ui/switch";
import { Toast } from "./Toast";

export function ActiveSwitch({
  title,
  active,
  save,
}: {
  title: string;
  active: boolean;
  /* the server action that stores the new setting */
  save: (next: boolean) => Promise<{ problem?: string }>;
}) {
  const [on, showOn] = useOptimistic(active);
  const [saving, startTransition] = useTransition();
  const [problem, setProblem] = useState<{ text: string; turn: number }>();

  function change(next: boolean) {
    if (saving) return;
    startTransition(async () => {
      showOn(next);
      let text: string | undefined;
      try {
        text = (await save(next)).problem;
      } catch (error) {
        console.error("The entry could not be switched:", error);
        text = "That change couldn't be saved. Try again.";
      }
      setProblem((before) =>
        text ? { text, turn: (before?.turn ?? 0) + 1 } : undefined,
      );
    });
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <Switch
          checked={on}
          onCheckedChange={change}
          aria-label={`Show ${title} on the website`}
        />
        {/* the switch already says this to a screen reader */}
        <span aria-hidden="true" className={on ? "" : "text-muted-foreground"}>
          {on ? "Shown" : "Hidden"}
        </span>
      </div>
      {problem && <Toast key={problem.turn} message={problem.text} stays />}
    </>
  );
}
