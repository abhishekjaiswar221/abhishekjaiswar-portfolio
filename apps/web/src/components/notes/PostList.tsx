import Link from "next/link";
import type { Note } from "@/lib/data/types";
import { formatNoteDate } from "@/lib/format";

/* One row per note: date, title with summary, read time. The notes index passes
   `showCategory` to add the category above each title. */
export function PostList({
  notes,
  showCategory = false,
}: {
  notes: Note[];
  showCategory?: boolean;
}) {
  return (
    <ul className="post-list" data-reveal>
      {notes.map((n) => (
        <li key={n.slug}>
          <Link href={`/notes/${n.slug}`}>
            <time className="mono" dateTime={n.date}>
              {formatNoteDate(n.date)}
            </time>
            <span className="post-main">
              {showCategory && (
                <span className="post-cat mono">{n.category}</span>
              )}
              <span className="post-title">{n.title}</span>
              <span className="post-sum">{n.summary}</span>
            </span>
            <span className="mono">
              {n.minutes} min<span className="visually-hidden"> read</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
