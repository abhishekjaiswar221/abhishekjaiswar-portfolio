import type { CSSProperties } from "react";
import { getSettings } from "@/lib/data";
import { formatDayMonth } from "@/lib/format";
import { getActivity } from "@/lib/github";
import type { Commit, Language } from "@/lib/github/activity";
import { ContributionGraph } from "./ContributionGraph";

const numbers = new Intl.NumberFormat("en-IN");

function Total({ value, label }: { value: number; label: string }) {
  return (
    <p className="gh-card gh-total">
      {/* the number is in the page without JavaScript; motion counts up to it */}
      <b data-count={value}>{numbers.format(value)}</b>
      <span>{label}</span>
    </p>
  );
}

function Languages({ languages }: { languages: Language[] }) {
  return (
    <div className="gh-card gh-langs">
      <h3 className="mono">most used languages</h3>
      <ul>
        {languages.map(({ name, color, percent }) => (
          <li key={name}>
            <span className="gh-lang">
              <i
                aria-hidden="true"
                style={color ? { background: color } : undefined}
              />
              {name}
            </span>
            <span className="gh-bar" aria-hidden="true">
              <span style={{ "--v": percent / 100 } as CSSProperties} />
            </span>
            <span className="mono">{percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Commits({ commits }: { commits: Commit[] }) {
  return (
    <div className="gh-card" data-reveal>
      <h3 className="mono">recent commits</h3>
      <ul className="gh-commits">
        {commits.map((commit) => (
          <li key={commit.url}>
            <a href={commit.url} target="_blank" rel="noreferrer">
              <span className="gh-repo">{commit.repo}</span>
              <span className="gh-message">{commit.message}</span>
              <time className="mono" dateTime={commit.date}>
                {formatDayMonth(commit.date)}
              </time>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function GithubActivity() {
  const { github } = await getSettings();
  const wanted =
    github.stats || github.languages || github.graph || github.commits;
  if (!github.show || !wanted) return null;
  const activity = await getActivity(github);
  if (!activity) return null;

  const languages = github.languages && activity.languages.length > 0;
  const commits = github.commits && activity.commits.length > 0;

  return (
    <section className="section" id="github" aria-labelledby="github-title">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="github-title">
            Proof I <em>keep shipping</em>
          </h2>
          <p>The last year of my work on GitHub, refreshed through the day.</p>
        </header>
        <div className="gh">
          {(github.stats || languages) && (
            <div
              className="gh-top"
              data-only={
                !github.stats ? "languages" : !languages ? "totals" : undefined
              }
              data-reveal
            >
              {github.stats && (
                <div className="gh-totals">
                  <Total
                    value={activity.total}
                    label="contributions in the last year"
                  />
                  <Total value={activity.repos} label="public repositories" />
                </div>
              )}
              {languages && <Languages languages={activity.languages} />}
            </div>
          )}
          {github.graph && (
            <div className="gh-card" data-reveal>
              <h3 className="mono">contributions, day by day</h3>
              <ContributionGraph
                weeks={activity.weeks}
                longestStreak={activity.longestStreak}
                best={activity.best}
              />
            </div>
          )}
          {commits && <Commits commits={activity.commits} />}
        </div>
        <p className="more">
          <a
            className="link-mono"
            href={`https://github.com/${github.username}`}
            target="_blank"
            rel="noreferrer"
          >
            see it all on GitHub ↗
          </a>
        </p>
      </div>
    </section>
  );
}
