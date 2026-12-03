"use client";

/* While music plays, a way to stop it from any page, including those without a
   ticket. */
import { toggle } from "@/lib/player";
import { PlayIcon } from "./PlayButton";
import { usePlayer } from "./usePlayer";

export function NowPlaying() {
  const { track, playing } = usePlayer();
  if (!track || !playing) return null;

  return (
    <button
      type="button"
      className="now-chip mono"
      onClick={() => toggle(track)}
      aria-label={`Pause ${track.track} by ${track.artist}`}
    >
      <PlayIcon playing />
      <span>{track.track}</span>
    </button>
  );
}
