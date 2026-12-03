"use client";

import { toggle, type Track } from "@/lib/player";
import { usePlayer } from "./usePlayer";

export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      {playing ? (
        <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />
      ) : (
        <path d="M3 1.5 10.5 6 3 10.5z" fill="currentColor" />
      )}
    </svg>
  );
}

export function PlayButton({ track }: { track: Track }) {
  const now = usePlayer();
  const on = now.playing && now.track?.src === track.src;

  return (
    <button
      type="button"
      className="play-btn"
      onClick={() => toggle(track)}
      aria-label={`${on ? "Pause" : "Play"} ${track.track} by ${track.artist}`}
    >
      <PlayIcon playing={on} />
    </button>
  );
}
