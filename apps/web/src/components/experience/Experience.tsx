"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { jobs, timelineAxis } from "@/content/experience";

type View = "list" | "timeline";

const VIEWS: View[] = ["list", "timeline"];

/* position of a year on the axis, 0 to 1 */
function at(year: number) {
  const { from, to } = timelineAxis;
  return Math.min(1, Math.max(0, (year - from) / (to - from)));
}

export function Experience() {
  const [view, setView] = useState<View>("list");

  return (
    <section
      className="section"
      id="experience"
      aria-labelledby="experience-title"
    >
      <div className="wrap">
        <header className="section-head section-head--row" data-reveal>
          <div>
            <h2 id="experience-title">Where I&apos;ve been working</h2>
            <p>The companies and teams I&apos;ve built with.</p>
          </div>
          <div
            className="fn-exp-toggle"
            role="group"
            aria-label="Experience view"
          >
            {VIEWS.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </header>
        <div className="fn-exp" data-view={view} data-reveal>
          <ol className="exp-list">
            {jobs.map((j) => (
              <li
                key={j.role}
                className="exp"
                style={
                  {
                    "--from": at(j.span.from),
                    "--to": at(j.span.to),
                  } as CSSProperties
                }
              >
                <Image
                  src={j.logo.src}
                  alt=""
                  width={j.logo.width}
                  height={j.logo.height}
                />
                <span className="exp-role">
                  <b>{j.role}</b> · {j.org}
                </span>
                <span className="mono exp-years">{j.years}</span>
                <span className="exp-line">{j.line}</span>
              </li>
            ))}
          </ol>
          <p className="exp-axis mono" aria-hidden="true">
            {timelineAxis.labels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
