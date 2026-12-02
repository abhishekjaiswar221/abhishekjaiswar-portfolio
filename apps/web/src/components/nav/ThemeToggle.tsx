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
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      {/* the sun offers light, the moon offers dark */}
      <svg
        className="icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
}
