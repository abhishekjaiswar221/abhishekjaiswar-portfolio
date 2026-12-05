/* /llms.txt: a plain summary of the site for AI assistants, in the layout
   proposed at llmstxt.org, written from the same content the pages show. */
import type {
  Job,
  Note,
  Product,
  Project,
  Service,
  Social,
} from "./data/types";
import { SITE_DESCRIPTION, SITE_NAME } from "./seo";

export type LlmsContent = {
  lede: string;
  services: Service[];
  steps: Service[];
  projects: Project[];
  products: Product[];
  jobs: Job[];
  /* the written ones only */
  notes: Note[];
  socials: Social[];
};

/* one entry, one line, whatever was typed into the admin */
const line = (text: string) => text.replace(/\s+/g, " ").trim();
const label = (text: string) => line(text).replace(/[[\]]/g, "");

export function llmsText(site: URL, content: LlmsContent) {
  const at = (path: string) => new URL(path, site).href;
  const link = (name: string, href: string, about = "") =>
    `- [${label(name)}](${href})${about && `: ${line(about)}`}`;
  const item = (name: string, about: string) =>
    `- ${line(name)}: ${line(about)}`;
  const section = (title: string, lines: string[]) =>
    lines.length ? [`## ${title}\n\n${lines.join("\n")}`] : [];

  return `${[
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    ...(content.lede ? [line(content.lede)] : []),
    ...section(
      "Services",
      content.services.map((s) => item(s.title, s.text)),
    ),
    ...section(
      "How a project runs",
      content.steps.map((s) => item(s.title, s.text)),
    ),
    ...section(
      "Projects",
      content.projects.map((p) => {
        const about = `${p.outcome.value}${p.outcome.suffix} ${p.outcome.text}. Built with ${p.stack.join(", ")}. Status: ${p.status}.`;
        const href = p.site ?? p.code;
        return href?.startsWith("https://")
          ? link(p.title, href, about)
          : item(p.title, about);
      }),
    ),
    ...section(
      "Own products",
      content.products.map((p) =>
        item(`${p.name} (${p.years}, ${p.status})`, p.blurb),
      ),
    ),
    ...section(
      "Experience",
      content.jobs.map((j) => item(`${j.role}, ${j.org} (${j.years})`, j.line)),
    ),
    ...section(
      "Notes",
      content.notes.map((n) =>
        link(n.title, at(`/notes/${n.slug}`), n.summary),
      ),
    ),
    ...section("Pages", [
      link("Home", at("/")),
      link("All projects", at("/projects")),
      link("All notes", at("/notes")),
      link("Links", at("/links")),
      link("Contact", at("/#contact"), "start a project or ask a question"),
    ]),
    ...section(
      "Elsewhere",
      content.socials
        .filter((s) => s.href.startsWith("https://"))
        .map((s) => link(s.label, s.href)),
    ),
  ].join("\n\n")}\n`;
}
