import Link from "next/link";
import { SiteImage } from "@/components/SiteImage";
import { getProjects } from "@/lib/data";
import type { Project } from "@/lib/data/types";

const numFmt = new Intl.NumberFormat("en-IN");

const stampClass: Record<Project["status"], string> = {
  live: "stamp is-live",
  shipping: "stamp",
  archived: "stamp is-archived",
};

function NewTab() {
  return <span className="visually-hidden"> (opens in a new tab)</span>;
}

function Entry({ project: p, delay }: { project: Project; delay?: number }) {
  const href = p.site ?? p.code;
  return (
    <article className="field-entry" data-reveal data-delay={delay}>
      <a
        className="entry-shot ph"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
      >
        <SiteImage
          src={p.shot}
          alt=""
          width={1600}
          height={1000}
          sizes="(max-width: 799px) 100vw, 560px"
        />
      </a>
      <header className="entry-top">
        <p className="entry-no mono">
          No. {p.no} · {p.date}
        </p>
        <p className={stampClass[p.status]}>{p.status}</p>
      </header>
      <h3>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {p.title}
          <NewTab />
        </a>
      </h3>
      <p className="entry-outcome">
        →{" "}
        <span data-count={p.outcome.value} data-suffix={p.outcome.suffix}>
          {numFmt.format(p.outcome.value)}
          {p.outcome.suffix}
        </span>{" "}
        {p.outcome.text}
      </p>
      <footer className="entry-foot">
        <p className="mono entry-stack">{p.stack.join(" · ")}</p>
        <p className="entry-links">
          {p.site && (
            <a
              className="link-mono"
              href={p.site}
              target="_blank"
              rel="noopener noreferrer"
            >
              visit site ↗<NewTab />
            </a>
          )}
          {p.code && (
            <a
              className="link-mono"
              href={p.code}
              target="_blank"
              rel="noopener noreferrer"
            >
              code ↗<NewTab />
            </a>
          )}
        </p>
      </footer>
    </article>
  );
}

export async function FieldEntries() {
  const projects = await getProjects();
  if (projects.length === 0) return null;

  return (
    <section className="section" id="entries" aria-labelledby="entries-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="entries-title">
            Pages from the <em>build notebook</em>
          </h2>
          <p>Client work from my notes: what each one was, and what changed.</p>
        </header>
        <ol className="entry-list">
          {projects.map((p, i) => (
            <li key={p.no}>
              {/* the right-hand card settles in just after its neighbour */}
              <Entry project={p} delay={i % 2 ? 60 : undefined} />
            </li>
          ))}
        </ol>
        <p className="more">
          <Link className="link-mono" href="/projects">
            every entry in the notebook →
          </Link>
        </p>
      </div>
    </section>
  );
}
