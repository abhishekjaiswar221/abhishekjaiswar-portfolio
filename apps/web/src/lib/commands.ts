/* Command menu data and matching, ported from design/js/core.js. Commands are
   plain data with an action key; CommandMenu decides what each action does,
   so this file stays free of React and the DOM. */
import type { Social } from "./data/types";

export type Action =
  | { kind: "section"; id: string }
  | { kind: "page"; href: string }
  | { kind: "external"; href: string }
  | { kind: "copy-email" }
  | { kind: "theme" };

export type Command = {
  id: string;
  group: "Go to" | "Pages" | "Actions" | "Elsewhere";
  label: string;
  keywords: string[];
  action: Action;
};

const section = (id: string, label: string, keywords: string[]): Command => ({
  id: `go-${id}`,
  group: "Go to",
  label,
  keywords,
  action: { kind: "section", id },
});

const page = (
  id: string,
  label: string,
  href: string,
  keywords: string[],
): Command => ({
  id: `pg-${id}`,
  group: "Pages",
  label,
  keywords,
  action: { kind: "page", href },
});

const elsewhere = (socials: Social[], label: string): Command[] =>
  socials
    .filter((s) => s.label === label)
    .map((s) => ({
      id: `out-${s.label.toLowerCase()}`,
      group: "Elsewhere",
      label: s.label,
      keywords: label === "GitHub" ? ["code", "repos"] : ["cv"],
      action: { kind: "external", href: s.href },
    }));

export const buildCommands = (
  socials: Social[],
  contactEmail: string,
): Command[] => [
  section("entries", "Field entries", ["work", "projects", "lab"]),
  section("products", "Own products", ["started", "ventures"]),
  section("services", "Services", ["hire", "process", "pricing"]),
  section("experience", "Experience", ["jobs", "timeline", "about"]),
  section("stack", "Stack", ["tools", "tech", "skills"]),
  section("offscreen", "Off-screen", [
    "travel",
    "photos",
    "anime",
    "running",
    "music",
  ]),
  section("globe", "Globe", ["where", "time", "travel"]),
  section("contact", "Contact", ["start a project", "email", "call"]),
  page("projects", "All projects", "/projects", ["archive", "entries"]),
  page("notes", "Notes", "/notes", ["blog", "writing", "posts"]),
  page("links", "Links", "/links", ["socials", "link in bio"]),
  ...(contactEmail
    ? [
        {
          id: "copy-email",
          group: "Actions",
          label: "Copy email",
          keywords: ["mail", "contact"],
          action: { kind: "copy-email" },
        } satisfies Command,
      ]
    : []),
  {
    id: "theme",
    group: "Actions",
    label: "Toggle theme",
    keywords: ["dark", "light", "mode"],
    action: { kind: "theme" },
  },
  ...elsewhere(socials, "GitHub"),
  ...elsewhere(socials, "LinkedIn"),
];

/* Label starting with the query beats label containing it, which beats a
   keyword match; ties keep list order. An empty query returns everything. */
export function filterCommands(query: string, commands: Command[]): Command[] {
  const q = query.trim().toLowerCase();
  if (!q) return commands.slice();
  return commands
    .map((c, i) => {
      const l = c.label.toLowerCase();
      const s = l.startsWith(q)
        ? 3
        : l.includes(q)
          ? 2
          : c.keywords.some((k) => k.toLowerCase().includes(q))
            ? 1
            : -1;
      return { c, s, i };
    })
    .filter((x) => x.s > -1)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.c);
}
