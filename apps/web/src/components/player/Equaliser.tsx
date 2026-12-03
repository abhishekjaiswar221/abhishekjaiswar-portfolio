"use client";

import { usePlayer } from "./usePlayer";

/* The bars beside a track. Where the track can be played, they move only while
   it is playing. */
export function Equaliser({ src }: { src?: string }) {
  const now = usePlayer();
  const still = src !== undefined && !(now.playing && now.track?.src === src);

  return (
    <span className={still ? "eq is-still" : "eq"} aria-hidden="true">
      <b />
      <b />
      <b />
      <b />
    </span>
  );
}
