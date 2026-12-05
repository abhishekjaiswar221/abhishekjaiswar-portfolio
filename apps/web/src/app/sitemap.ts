import type { MetadataRoute } from "next";
import { getLastChanges, getWrittenNotes } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  /* a sitemap needs whole addresses */
  if (!site) return [];
  const at = (path: string) => new URL(path, site).href;
  const [notes, changed] = await Promise.all([
    getWrittenNotes(),
    getLastChanges(),
  ]);
  return [
    ...(["/", "/projects", "/notes", "/links"] as const).map((path) => ({
      url: at(path),
      lastModified: changed[path],
    })),
    ...notes.map((note) => ({
      url: at(`/notes/${note.slug}`),
      lastModified: note.updatedAt,
    })),
  ];
}
