/* How the projects page filters and colours repos */
import type { RepoKind } from "./data/types";

export const REPO_FILTERS: { kind: RepoKind | "all"; label: string }[] = [
  { kind: "all", label: "all" },
  { kind: "client", label: "client work" },
  { kind: "product", label: "products" },
  { kind: "tool", label: "tools" },
];

/* GitHub's linguist colours for the languages in use */
export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Java: "#B07219",
};

export function isRepoKind(s: string): s is RepoKind {
  return s === "client" || s === "product" || s === "tool";
}
