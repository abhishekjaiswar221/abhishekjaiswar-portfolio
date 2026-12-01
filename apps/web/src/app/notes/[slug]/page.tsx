import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { noteBodies } from "@/content/note-bodies";
import { getNote, getNotes } from "@/lib/data";
import { formatNoteDate } from "@/lib/format";
import { nextNote } from "@/lib/notes";

/* only the notes that exist; any other slug is a 404 */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNotes()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.summary,
    openGraph: {
      type: "article",
      title: `${note.title} · Abhishek Jaiswar`,
      description: note.summary,
      publishedTime: note.date,
    },
    /* keep unwritten notes out of search results */
    robots: noteBodies[slug] ? undefined : { index: false },
  };
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const note = await getNote(slug);
  if (!note) notFound();
  const body = noteBodies[slug];
  const next = nextNote(await getNotes(), slug);
  /* the arrow stays on the same line as the title's last word */
  const lastWord = next ? next.title.lastIndexOf(" ") + 1 : 0;

  return (
    <article className="post">
      <div className="wrap post-col">
        <Link className="link-mono" href="/notes">
          ← all notes
        </Link>
        <p className="mono post-meta">
          <time dateTime={note.date}>{formatNoteDate(note.date)}</time> ·{" "}
          {note.minutes} min read · {note.category}
        </p>
        <h1>{note.title}</h1>
        <div className="prose notebook-page">
          {body?.content ?? (
            <>
              <p>{note.summary}</p>
              <p>I haven&apos;t written this one up yet.</p>
            </>
          )}
        </div>
        {body && (
          <aside className="post-cta ticket-card">
            <p>{body.cta}</p>
            <Link className="btn btn--primary" href="/#contact">
              Let&apos;s build yours
            </Link>
          </aside>
        )}
        {next && (
          <Link
            className="next-project ticket-card"
            href={`/notes/${next.slug}`}
          >
            <span className="mono">next post · {next.minutes} min read</span>
            <span className="next-name">
              {next.title.slice(0, lastWord)}
              <span className="next-tail">
                {next.title.slice(lastWord)}{" "}
                <span className="next-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </span>
          </Link>
        )}
      </div>
    </article>
  );
}
