import type { MetadataRoute } from "next";
import { getWrittenNotes } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  /* a sitemap needs whole addresses */
  if (!site) return [];
  const at = (path: string) => new URL(path, site).href;
  const notes = await getWrittenNotes();
  return [
    ...["/", "/projects", "/notes", "/links"].map((path) => ({
      url: at(path),
    })),
    ...notes.map((note) => ({
      url: at(`/notes/${note.slug}`),
      lastModified: note.updatedAt,
    })),
  ];
}
