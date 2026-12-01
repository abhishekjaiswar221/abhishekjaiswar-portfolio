import Link from "next/link";
import { latestNotes } from "@/content/notes";
import { PostList } from "./PostList";

export function Notes() {
  return (
    <section className="section" id="notes" aria-labelledby="notes-title">
      <div className="wrap">
        <header className="section-head section-head--row" data-reveal>
          <div>
            <h2 id="notes-title">Things I wrote down</h2>
            <p>Short posts on building products and working with founders.</p>
          </div>
          <Link className="link-mono" href="/notes">
            the whole notebook →
          </Link>
        </header>
        <PostList notes={latestNotes(5)} />
      </div>
    </section>
  );
}
