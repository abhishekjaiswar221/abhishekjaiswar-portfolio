import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { PostList } from "@/components/notes/PostList";
import { PageHead } from "@/components/PageHead";
import { getNotes } from "@/lib/data";
import { canonical } from "@/lib/seo";
import { shareImages } from "@/lib/share-image";
import { siteUrl } from "@/lib/site-url";
import { noteList } from "@/lib/structured-data";

const description =
  "The notebook: process, engineering, pricing, and what running and travel taught me about building.";

export const metadata: Metadata = {
  title: "Notes",
  description,
  alternates: canonical("/notes"),
  openGraph: {
    title: "Notes · Abhishek Jaiswar",
    description,
    images: shareImages,
  },
};

export default async function NotesPage() {
  const notes = await getNotes();
  const address = siteUrl();

  return (
    <>
      <JsonLd data={address && noteList(address)} />
      <PageHead
        title={
          <>
            Things I <span className="hl">wrote down</span>
          </>
        }
        lede="What I learn building products for founders, written down so I stop relearning it."
      />
      <section className="section section--tight" aria-label="All notes">
        <div className="wrap">
          {notes.length > 0 ? (
            <PostList notes={notes} showCategory />
          ) : (
            <p className="lede">No notes yet.</p>
          )}
        </div>
      </section>
    </>
  );
}
