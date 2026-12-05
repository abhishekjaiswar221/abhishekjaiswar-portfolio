"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { Repo, RepoKind } from "@/lib/data/types";
import { formatMonth } from "@/lib/format";
import { isRepoKind, LANG_COLORS, REPO_FILTERS } from "@/lib/repos";

type Filter = RepoKind | "all";

/* The hash picks the starting filter, so /projects#client opens on client
   work. It is read after mount: the server renders everything. */
function filterFromHash(repos: Repo[]): Filter {
  const h = window.location.hash.slice(1);
  return isRepoKind(h) && repos.some((r) => r.kind === h) ? h : "all";
}

export function RepoList({ repos }: { repos: Repo[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    const sync = () => setFilter(filterFromHash(repos));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [repos]);

  /* a filter with nothing under it is not offered */
  const filters = REPO_FILTERS.filter(
    (f) => f.kind === "all" || repos.some((r) => r.kind === f.kind),
  );

  const n = repos.filter((r) => filter === "all" || r.kind === filter).length;

  return (
    <>
      <div className="repo-bar">
        {filters.length > 1 && (
          <div className="repo-filter" role="group" aria-label="Show">
            {filters.map((f) => (
              <button
                key={f.kind}
                type="button"
                aria-pressed={filter === f.kind}
                onClick={() => setFilter(f.kind)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
        <p className="repo-count mono" aria-live="polite">
          {n} {n === 1 ? "project" : "projects"}
        </p>
      </div>
      <ul className="repo-grid">
        {repos.map((r) => (
          <RepoCard
            key={r.name}
            repo={r}
            hidden={filter !== "all" && r.kind !== filter}
          />
        ))}
      </ul>
    </>
  );
}

function OutLink({ href, label }: { href: string; label: string }) {
  return (
    <a className="link-mono" href={href} target="_blank" rel="noopener">
      {label} ↗<span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function RepoCard({ repo: r, hidden }: { repo: Repo; hidden: boolean }) {
  const color = r.color ?? LANG_COLORS[r.language];
  return (
    <li className="repo paper-card" hidden={hidden}>
      <div className="repo-top">
        <h3>{r.name}</h3>
        {r.archived && <p className="stamp is-archived">archived</p>}
      </div>
      {r.description && <p className="repo-desc">{r.description}</p>}
      {r.topics.length > 0 && (
        <ul className="repo-topics" aria-label="Topics">
          {r.topics.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      <p className="repo-meta">
        {r.language && (
          <span className="lang">
            <span
              className="lang-dot"
              style={color ? ({ "--lang": color } as CSSProperties) : {}}
              aria-hidden="true"
            />
            {r.language}
          </span>
        )}
        {r.stars === null ? (
          <span>private repo</span>
        ) : (
          <span>
            <span aria-hidden="true">★</span> {r.stars}
            <span className="visually-hidden"> stars</span>
          </span>
        )}
        <span>updated {formatMonth(r.updated)}</span>
      </p>
      {(r.homepage || r.code) && (
        <p className="repo-links">
          {r.homepage && <OutLink href={r.homepage} label="live" />}
          {r.code && <OutLink href={r.code} label="code" />}
        </p>
      )}
    </li>
  );
}
