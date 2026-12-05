/* The facts on a page restated for machines, as schema.org JSON-LD. Only what
   the pages themselves show goes in. Testimonials stay out: search engines
   don't count reviews a site publishes about itself. */
import type { Note, Project, Repo, Service, Social } from "./data/types";
import { SITE_DESCRIPTION, SITE_NAME } from "./seo";

type Thing = Record<string, unknown>;

const at = (site: URL, path: string) => new URL(path, site).href;
const personId = (site: URL) => at(site, "/#person");
const websiteId = (site: URL) => at(site, "/#website");
/* a "#" or an in-site path is not an address elsewhere */
const outside = (href: string | undefined) =>
  href?.startsWith("https://") ? href : undefined;

const graph = (...things: Thing[]) => ({
  "@context": "https://schema.org",
  "@graph": things,
});

/* the trail from the home page to this one */
function breadcrumbs(site: URL, trail: [name: string, path: string][]): Thing {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as const, ...trail].map(
      ([name, path], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: at(site, path),
      }),
    ),
  };
}

/* on every page: who this is, and whose site */
export function identity(site: URL, socials: Social[]) {
  const sameAs = socials.flatMap((s) => outside(s.href) ?? []);
  return graph(
    {
      "@type": "Person",
      "@id": personId(site),
      name: SITE_NAME,
      url: at(site, "/"),
      jobTitle: "Developer",
      description: SITE_DESCRIPTION,
      address: { "@type": "PostalAddress", addressCountry: "IN" },
      sameAs: sameAs.length ? sameAs : undefined,
    },
    {
      "@type": "WebSite",
      "@id": websiteId(site),
      name: SITE_NAME,
      url: at(site, "/"),
      inLanguage: "en",
      publisher: { "@id": personId(site) },
    },
  );
}

/* the home page: what can be hired, and what has been built */
export function work(site: URL, services: Service[], projects: Project[]) {
  const things: Thing[] = [
    ...services.map((s) => ({
      "@type": "Service",
      name: s.title,
      description: s.text,
      provider: { "@id": personId(site) },
    })),
    ...projects.map((p) => ({
      "@type": "CreativeWork",
      name: p.title,
      description: `${p.outcome.value}${p.outcome.suffix} ${p.outcome.text}`,
      keywords: p.stack.join(", ") || undefined,
      url: outside(p.site),
      creator: { "@id": personId(site) },
    })),
  ];
  return things.length ? graph(...things) : undefined;
}

export function projectList(site: URL, repos: Repo[]) {
  return graph(breadcrumbs(site, [["Projects", "/projects"]]), {
    "@type": "ItemList",
    name: "All projects",
    itemListElement: repos.map((repo, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "SoftwareSourceCode",
        name: repo.name,
        description: repo.description || undefined,
        programmingLanguage: repo.language || undefined,
        codeRepository: outside(repo.code),
        url: outside(repo.homepage),
        author: { "@id": personId(site) },
      },
    })),
  });
}

export const noteList = (site: URL) =>
  graph(breadcrumbs(site, [["Notes", "/notes"]]));

export function article(
  site: URL,
  note: Note,
  { image, updatedAt }: { image: string; updatedAt?: Date },
) {
  const path = `/notes/${note.slug}`;
  return graph(
    {
      "@type": "BlogPosting",
      headline: note.title,
      description: note.summary,
      articleSection: note.category,
      datePublished: note.date,
      dateModified: updatedAt?.toISOString(),
      image: at(site, image),
      url: at(site, path),
      mainEntityOfPage: at(site, path),
      author: { "@id": personId(site) },
      publisher: { "@id": personId(site) },
      isPartOf: { "@id": websiteId(site) },
    },
    breadcrumbs(site, [
      ["Notes", "/notes"],
      [note.title, path],
    ]),
  );
}
