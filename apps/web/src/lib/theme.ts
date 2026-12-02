/* Theme: light paper is native, dark is opt-in and stored as `fn-theme`.
   The OS setting is ignored on purpose. The inline head script in
   app/layout.tsx applies the stored value before first paint. */

import { prefersReducedMotion } from "./reveal";

export type Theme = "light" | "dark";

export const THEME_KEY = "fn-theme";
export const THEME_EVENT = "fn:theme";

export function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

/* Browser chrome follows the paper colour of the active theme. */
export function syncThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const paper = getComputedStyle(document.documentElement)
    .getPropertyValue("--paper")
    .trim();
  meta.setAttribute(
    "content",
    paper || (getTheme() === "dark" ? "#1A1917" : "#EFEBE3"),
  );
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
}

/* `fade` eases the colours across; leave it off when something else is already
   showing the change */
export function setTheme(theme: Theme, { fade = true } = {}) {
  const root = document.documentElement;
  if (fade) {
    root.classList.add("theme-swap");
    window.setTimeout(() => root.classList.remove("theme-swap"), 300);
  }
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable: this session only */
  }
  syncThemeColor();
  document.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

const SPREAD_MS = 400;

/* The new theme spreads in a circle from `from`, or from the middle of the
   screen: the circle variant of Magic UI's Animated Theme Toggler
   (magicui.design). Without view transitions, or for readers who ask for less
   motion, the colours simply fade. */
export function toggleTheme(from?: Element) {
  const root = document.documentElement;
  if (root.dataset.themeVt) return;
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  if (!document.startViewTransition || prefersReducedMotion()) {
    setTheme(next);
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const box = from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : width / 2;
  const y = box ? box.top + box.height / 2 : height / 2;
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  /* percentages, which stay in place on scaled displays */
  const at = `${(x / width) * 100}% ${(y / height) * 100}%`;
  const full = (radius / (Math.hypot(width, height) / Math.SQRT2)) * 100;
  const clipPath = [`circle(0% at ${at})`, `circle(${full}% at ${at})`];

  root.dataset.themeVt = "active";
  root.style.setProperty("--theme-vt-from", clipPath[0]!);
  const transition = document.startViewTransition(() =>
    setTheme(next, { fade: false }),
  );
  let spread: Animation | undefined;
  transition.ready
    .then(() => {
      spread = root.animate(
        { clipPath },
        {
          duration: SPREAD_MS,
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
}

/* React's dev remount resets <html> attributes, which drops what the head
   script set. Re-apply from storage; a no-op in production. */
export function restoreTheme() {
  if (getTheme() !== readStoredTheme()) applyTheme(readStoredTheme());
  syncThemeColor();
}

/* For useSyncExternalStore: notify whenever data-theme changes on <html>. */
export function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}
