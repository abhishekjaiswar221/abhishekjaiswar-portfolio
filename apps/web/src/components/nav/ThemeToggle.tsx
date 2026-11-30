"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  getTheme,
  restoreTheme,
  subscribeTheme,
  toggleTheme,
} from "@/lib/theme";

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => getTheme() === "dark",
    () => false,
  );

  useLayoutEffect(restoreTheme, []);

  return (
    <button
      className="icon-btn"
      type="button"
      aria-pressed={dark}
      aria-label="Dark theme"
      onClick={toggleTheme}
    >
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
