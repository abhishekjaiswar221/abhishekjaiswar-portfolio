"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";

type State = "idle" | "copied" | "failed";

const LABEL: Record<State, string> = {
  idle: "copy",
  copied: "copied ✓",
  failed: "press ⌘C",
};

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(email);
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button
      className={state === "copied" ? "copy-btn is-copied" : "copy-btn"}
      type="button"
      onClick={onClick}
    >
      <span className="copy-text">{email}</span>
      <span className="copy-state mono" aria-live="polite">
        {LABEL[state]}
      </span>
    </button>
  );
}
