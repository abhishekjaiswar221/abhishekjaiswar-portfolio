"use client";

/* Magic UI's Animated Theme Toggler (magicui.design), circle variant: the new
   theme spreads from the button. Changed here to stay still for readers who
   ask for less motion, and to keep the choice across React's remounts. */
import { MoonIcon, SunIcon } from "lucide-react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { THEME_KEY } from "@/lib/theme";

const DURATION = 400;

const isDark = () => document.documentElement.classList.contains("dark");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function apply(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
}

function save(dark: boolean) {
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    /* storage unavailable: this visit only */
  }
}

export function AnimatedThemeToggler({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const button = useRef<HTMLButtonElement>(null);

  /* React's dev remount drops the class the head script set */
  useLayoutEffect(() => {
    try {
      apply(localStorage.getItem(THEME_KEY) === "dark");
    } catch {
      /* keep what is showing */
    }
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    if (root.dataset.themeVt) return;
    const next = !isDark();
    const change = () => {
      apply(next);
      save(next);
    };
    if (
      !button.current ||
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      change();
      return;
    }

    const box = button.current.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    /* percentages, which stay in place on scaled displays */
    const at = `${(x / width) * 100}% ${(y / height) * 100}%`;
    const full = (radius / (Math.hypot(width, height) / Math.SQRT2)) * 100;
    const clipPath = [`circle(0% at ${at})`, `circle(${full}% at ${at})`];

    root.dataset.themeVt = "active";
    root.style.setProperty("--theme-vt-from", clipPath[0]!);
    const transition = document.startViewTransition(() => flushSync(change));
    let spread: Animation | undefined;
    transition.ready
      .then(() => {
        spread = root.animate(
          { clipPath },
          {
            duration: DURATION,
            easing: "ease-in-out",
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    void transition.finished.finally(() => {
      spread?.cancel();
      delete root.dataset.themeVt;
      root.style.removeProperty("--theme-vt-from");
    });
  };

  return (
    <Button
      ref={button}
      type="button"
      variant="ghost"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark theme"
      className={cn("size-11 md:size-9", className)}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}
