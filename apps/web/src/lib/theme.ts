/* Theme: light paper is native, dark is opt-in and stored as `fn-theme`.
   The OS setting is ignored on purpose. The inline head script in
   app/layout.tsx applies the stored value before first paint. */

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

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-swap");
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable: this session only */
  }
  syncThemeColor();
  window.setTimeout(() => root.classList.remove("theme-swap"), 300);
  document.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

export function toggleTheme() {
  setTheme(getTheme() === "dark" ? "light" : "dark");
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
