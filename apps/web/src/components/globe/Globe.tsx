"use client";

import Image from "next/image";
import { SiteImage } from "@/components/SiteImage";
import { useEffect, useRef, useState } from "react";
import type { Pin } from "@/lib/data/types";
import {
  clockIn,
  type GlobeData,
  globeCopy,
  locate,
  ME,
  minutesApart,
  usefulTz,
  visitorTz,
  weather,
} from "@/lib/globe";
import type { GlobeEngine } from "./engine";

const CACHE = "fn-globe";

function readCache(): GlobeData | null {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE) ?? "null") as GlobeData;
  } catch {
    return null;
  }
}
function writeCache(data: GlobeData) {
  try {
    sessionStorage.setItem(CACHE, JSON.stringify(data));
  } catch {
    /* storage unavailable: fetch again next time */
  }
}

async function loadData(): Promise<GlobeData> {
  const loc = await locate();
  const ip = loc?.source === "ip";
  const [youTemp, meTemp] = await Promise.all([
    ip ? weather(loc.lat, loc.lon) : Promise.resolve(null),
    weather(ME.lat, ME.lon),
  ]);
  const data = { loc, youTemp: ip ? youTemp : null, meTemp };
  writeCache(data);
  return data;
}

/* Where the visitor is, where I am, and the places I've been. Nothing runs
   until the section is near the screen. Every failure falls back: no IP → the
   browser time zone, no weather → no temperatures, no WebGL → the static image. */
export function Globe({ pins }: { pins: Pin[] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mount = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const engine = useRef<GlobeEngine | null>(null);
  const [copy, setCopy] = useState(
    "I'm in Pune, India (IST). I keep a few hours to overlap with your day.",
  );
  const [live, setLive] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let cancelled = false;
    let built = false;
    let started = false;
    const timers: number[] = [];

    async function build() {
      if (built || cancelled) return;
      built = true;
      const { hasWebGL, startGlobe } = await import("./engine");
      if (cancelled || !stage.current || !mount.current) return;
      if (!labels.current || !card.current || !hasWebGL()) return;
      let failed = false;
      engine.current = startGlobe({
        stage: stage.current,
        mount: mount.current,
        labels: labels.current,
        card: card.current,
        pins,
        onFail: () => {
          failed = true;
          setLive(false);
        },
      });
      if (!failed) {
        setLive(true);
        const data = readCache();
        if (data) engine.current.setYou(data.loc);
      }
    }

    function render(data: GlobeData) {
      if (cancelled) return;
      const tz = usefulTz(visitorTz());
      const mins =
        tz === "Asia/Kolkata" || tz === "Asia/Calcutta" ? 0 : minutesApart(tz);
      setCopy(
        globeCopy({
          city: data.loc?.city ?? null,
          youTemp: data.youTemp,
          meTemp: data.meTemp,
          minutesApart: mins,
          youTime: tz && mins !== null ? clockIn(tz) : null,
          meTime: clockIn(ME.tz),
        }),
      );
      engine.current?.setYou(data.loc);
      // the WebGL build (a blocking shader compile) waits until the words are
      // on the page, so slow devices never wait on it for them
      timers.push(window.setTimeout(build, 0));
    }

    function start() {
      if (started) return;
      started = true;
      timers.push(window.setTimeout(build, 2500)); // data hung: build anyway
      const cached = readCache();
      if (cached) render(cached);
      else
        loadData().then(render, () =>
          render({ loc: null, youTemp: null, meTemp: null }),
        );
    }

    const io = new IntersectionObserver(
      ([en]) => {
        if (en?.isIntersecting) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      timers.forEach(clearTimeout);
      engine.current?.destroy();
      engine.current = null;
      setLive(false);
    };
  }, [pins]);

  function pick(i: number) {
    setActive(i);
    engine.current?.fly(i);
  }

  const pin = active === null ? undefined : pins[active];

  return (
    <section
      ref={section}
      className="section"
      id="globe"
      aria-labelledby="globe-title"
    >
      <div className="wrap globe-grid">
        <div className="globe-copy" data-reveal>
          <h2 id="globe-title">
            Where you are, where I am, <em>where I&apos;ve been</em>
          </h2>
          <p aria-live="polite">{copy}</p>
          <p className="mono">stamps in my passport · pick one to fly there</p>
          <ul className="pin-list">
            {pins.map((p, i) => (
              <li key={p.name}>
                <button
                  className="pin-btn"
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => pick(i)}
                >
                  <span>{p.name}</span>
                  <span className="mono">{p.year}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="globe-privacy mono">
            Your rough city comes from your IP via ipwho.is and the weather from
            Open-Meteo. The result stays in this tab until you close it.
          </p>
        </div>
        <div
          ref={stage}
          className={live ? "globe-stage is-live" : "globe-stage"}
        >
          <Image
            className="globe-static"
            src="/img/globe-static.webp"
            alt="Dotted globe with a marker on Pune, India"
            width={1040}
            height={1040}
            sizes="(max-width: 859px) 100vw, 520px"
          />
          <div ref={mount} className="globe-gl" hidden={!live} />
          <div
            ref={labels}
            className="globe-labels"
            aria-hidden="true"
            hidden={!live}
          />
          <div ref={card} className="pin-card" role="status" hidden={!pin}>
            {pin && (
              <>
                <SiteImage
                  src={pin.photo}
                  alt=""
                  width={168}
                  height={96}
                  sizes="168px"
                />
                <span className="pin-name">{pin.name}</span>
                <span className="pin-year mono">{pin.year}</span>
                <span className="pin-note">{pin.note}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
