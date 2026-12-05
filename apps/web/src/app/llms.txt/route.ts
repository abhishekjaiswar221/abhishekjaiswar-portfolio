import {
  getJobs,
  getNotes,
  getProducts,
  getProjects,
  getServices,
  getSettings,
  getSocials,
  getSteps,
  getWrittenNotes,
} from "@/lib/data";
import { llmsText } from "@/lib/llms";
import { siteUrl } from "@/lib/site-url";

/* built ahead of time like the pages, and again after the admin saves */
export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const site = siteUrl();
  /* its links need whole addresses */
  if (!site) return new Response("Not found", { status: 404 });
  const [
    { hero },
    services,
    steps,
    projects,
    products,
    jobs,
    notes,
    written,
    socials,
  ] = await Promise.all([
    getSettings(),
    getServices(),
    getSteps(),
    getProjects(),
    getProducts(),
    getJobs(),
    getNotes(),
    getWrittenNotes(),
    getSocials(),
  ]);
  const slugs = new Set(written.map((note) => note.slug));

  return new Response(
    llmsText(site, {
      lede: hero.lede,
      services,
      steps,
      projects,
      products,
      jobs,
      notes: notes.filter((note) => slugs.has(note.slug)),
      socials,
    }),
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  );
}
