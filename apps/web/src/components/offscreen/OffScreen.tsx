import type { CSSProperties } from "react";
import Link from "next/link";
import { Equaliser } from "@/components/player/Equaliser";
import { PlayButton } from "@/components/player/PlayButton";
import { SiteImage } from "@/components/SiteImage";
import { getPhotos, getSettings, getWatching } from "@/lib/data";
import { playable } from "@/lib/track";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export async function OffScreen() {
  const [photos, watching, { runWeek, listening, sections }] =
    await Promise.all([getPhotos(), getWatching(), getSettings()]);
  const total = runWeek.km.reduce((sum, km) => sum + km, 0);
  const runs = runWeek.km.filter(Boolean).length;
  const track = playable(listening);
  /* a full bar is 9 km, or the longest run when one goes past that */
  const chartTop = Math.max(9, ...runWeek.km);
  /* a week of rest still shows once a pace has been saved */
  const ran = total > 0 || runWeek.pace !== "";
  const empty = !photos.length && !watching.length && !ran && !listening.track;
  if (!sections.offscreen || empty) {
    return null;
  }

  return (
    <section
      className="section"
      id="offscreen"
      aria-labelledby="offscreen-title"
    >
      <div className="wrap">
        <header className="section-head" data-reveal>
          <h2 id="offscreen-title">
            When I&apos;m <em>not building</em>
          </h2>
          <p>
            Travel, a camera, too much anime, early runs, and whatever is in my
            headphones.
          </p>
        </header>
        <div className="off-grid">
          {photos.length > 0 && (
            <div className="off-block off-travel" data-reveal>
              <h3 className="mono">travel · photos</h3>
              <div className="photo-row">
                {photos.map((photo) => (
                  <figure key={photo.src} className="photo taped">
                    <SiteImage
                      src={photo.src}
                      alt={photo.alt}
                      width={1200}
                      height={800}
                      sizes="(max-width: 859px) 50vw, 280px"
                    />
                    <figcaption className="mono">{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          {watching.length > 0 && (
            <div className="off-block ticket-card" data-reveal data-delay="60">
              <h3 className="mono">watching</h3>
              <ul className="watch-list">
                {watching.map((show) => (
                  <li key={show.title}>
                    <span>{show.title}</span>
                    <span className="mono">{show.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {ran && (
            <div className="off-block ticket-card" data-reveal data-delay="120">
              <h3 className="mono">this week · running</h3>
              <p className="week-total">
                <b>{total} km</b>{" "}
                <span className="mono">
                  {runs} runs · {runWeek.pace}
                </span>
              </p>
              <ol
                className="week-chart"
                aria-label="Kilometres per day this week"
              >
                {runWeek.km.map((km, i) => (
                  <li
                    key={days[i]}
                    className="bar"
                    style={{ "--v": km / chartTop } as CSSProperties}
                  >
                    <span className="visually-hidden">
                      {days[i]} {km ? `${km} km` : "rest"}
                    </span>
                    <span className="mono" aria-hidden="true">
                      {days[i]?.[0]}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {listening.track && (
            <div className="off-block ticket-card" data-reveal data-delay="180">
              <h3 className="mono">listening</h3>
              <p className="now-track">
                {track ? <PlayButton track={track} /> : <Equaliser />}
                <span className="now-title">
                  <b>{listening.track}</b>
                  <span className="mono">{listening.artist}</span>
                </span>
                {track && <Equaliser src={track.src} />}
              </p>
              <p className="mono">
                on repeat while I code ·{" "}
                <Link className="link" href="/links">
                  the playlist
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
