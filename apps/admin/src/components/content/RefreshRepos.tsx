"use client";

/* Reads GitHub now instead of waiting for the stored list to age. It stays
   focusable while working, so a keyboard user keeps their place. */
import { RefreshCwIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { refreshGithubRepos } from "@/lib/content/actions";
import { Toast } from "./Toast";

export function RefreshRepos() {
  const [reading, startTransition] = useTransition();
  const [said, say] = useState<{
    text: string;
    failed: boolean;
    turn: number;
  }>();

  function read() {
    if (reading) return;
    startTransition(async () => {
      let problem: string | undefined;
      try {
        problem = (await refreshGithubRepos()).problem;
      } catch (error) {
        console.error("GitHub could not be refreshed:", error);
        problem = "The list couldn't be refreshed. Try again.";
      }
      say((before) => ({
        text: problem ?? "Read from GitHub again.",
        failed: Boolean(problem),
        turn: (before?.turn ?? 0) + 1,
      }));
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={read}
        aria-disabled={reading || undefined}
        className="h-11 aria-disabled:cursor-default aria-disabled:opacity-40 sm:h-9"
      >
        <RefreshCwIcon
          aria-hidden="true"
          className={reading ? "motion-safe:animate-spin" : ""}
        />
        {reading ? "Reading GitHub…" : "Refresh from GitHub"}
      </Button>
      {said && (
        <Toast key={said.turn} message={said.text} stays={said.failed} />
      )}
    </>
  );
}
