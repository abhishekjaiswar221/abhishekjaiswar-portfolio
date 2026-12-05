"use client";

/* The year as a grid of days, a week to a column. Pointing at a day, tapping it
   or moving with the arrow keys says what happened on it. */
import {
  type KeyboardEvent,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { formatDayMonth, monthName } from "@/lib/format";
import type { Day } from "@/lib/github/activity";

const WEEKDAYS = "Sun Mon Tue Wed Thu Fri Sat".split(" ");

/* how far each arrow key moves: a week sideways, a day up or down */
const STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

const counted = (n: number) =>
  n === 0 ? "nothing" : `${n} contribution${n === 1 ? "" : "s"}`;

/* a month is named over its first week, where there is room for the name */
function monthLabels(weeks: Day[][]) {
  const starts = weeks.flatMap((week, column) => {
    const month = monthName(week[0]!.date);
    const before = weeks[column - 1]?.[0];
    return before && monthName(before.date) === month
      ? []
      : [{ month, column }];
  });
  return starts.filter(
    (start, i) => (starts[i + 1]?.column ?? weeks.length) - start.column >= 3,
  );
}

export function ContributionGraph({
  weeks,
  longestStreak,
  best,
}: {
  weeks: Day[][];
  longestStreak: number;
  best: Day | null;
}) {
  const all = weeks.flat();
  const [picked, setPicked] = useState<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  /* on a narrow screen, start at the newest week */
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const pick = (event: SyntheticEvent) => {
    const index = (event.target as HTMLElement).dataset.day;
    if (index !== undefined) setPicked(Number(index));
  };

  const move = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setPicked(null);
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next =
      picked === null
        ? all.length - 1
        : Math.min(all.length - 1, Math.max(0, picked + step));
    setPicked(next);
    scroller.current
      ?.querySelector(`[data-day="${next}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const day = picked === null ? undefined : all[picked];
  const summary = [
    longestStreak > 1 && `longest streak ${longestStreak} days`,
    best && `best day ${best.count}, on ${formatDayMonth(best.date)}`,
  ]
    .filter(Boolean)
    .join(" · ");
  const offsets = weeks.map((_, column) =>
    weeks.slice(0, column).reduce((sum, week) => sum + week.length, 0),
  );

  return (
    <>
      <div
        ref={scroller}
        className="gh-scroll"
        tabIndex={0}
        role="group"
        aria-label="Contribution graph. Use the arrow keys to read each day."
        onKeyDown={move}
      >
        <div
          className="gh-graph"
          style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}
          aria-hidden="true"
          onPointerOver={pick}
          onClick={pick}
          onPointerLeave={(event) => {
            /* a finger leaves as soon as it lifts: keep what it chose */
            if (event.pointerType === "mouse") setPicked(null);
          }}
        >
          {monthLabels(weeks).map(({ month, column }) => (
            <span
              key={column}
              className="gh-month mono"
              style={{ gridColumn: `${column + 1} / span 3`, gridRow: 1 }}
            >
              {month}
            </span>
          ))}
          {weeks.map((week, column) =>
            week.map((d, row) => {
              const index = offsets[column]! + row;
              return (
                <span
                  key={d.date}
                  className="gh-day"
                  data-day={index}
                  data-level={d.level}
                  data-picked={index === picked || undefined}
                  style={{ gridColumn: column + 1, gridRow: d.weekday + 2 }}
                />
              );
            }),
          )}
        </div>
      </div>
      <div className="gh-foot mono">
        <p aria-live="polite">
          {day
            ? `${WEEKDAYS[day.weekday]} ${formatDayMonth(day.date)}: ${counted(day.count)}`
            : summary}
        </p>
        <p className="gh-key" aria-hidden="true">
          less
          {[0, 1, 2, 3, 4].map((level) => (
            <span key={level} className="gh-day" data-level={level} />
          ))}
          more
        </p>
      </div>
    </>
  );
}
