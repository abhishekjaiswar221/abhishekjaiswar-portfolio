import type { Metadata } from "next";
import Link from "next/link";

const description = "This page was torn out of the notebook.";

export const metadata: Metadata = {
  title: "Page not found",
  description,
  openGraph: { title: "Page not found · Abhishek Jaiswar", description },
};

export default function NotFound() {
  return (
    <section className="page-head not-found">
      <div className="wrap">
        <p className="mono post-meta">404</p>
        <h1 data-reveal-lines>
          <span className="line">
            <span>
              This page was <span className="hl">torn out</span>
            </span>
          </span>
        </h1>
        <p className="lede" data-reveal data-delay="200">
          The link may be old, or the page moved. These still work:
        </p>
        <ul className="not-found-links" data-reveal data-delay="280">
          <li>
            <Link className="btn btn--primary" href="/">
              Back to the start
            </Link>
          </li>
          <li>
            <Link className="link-mono" href="/projects">
              projects →
            </Link>
          </li>
          <li>
            <Link className="link-mono" href="/notes">
              notes →
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
