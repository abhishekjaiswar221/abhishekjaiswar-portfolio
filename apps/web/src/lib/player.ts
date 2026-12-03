/* The one player for the track on repeat. It lives outside React, so every play
   button shows the same state and the music carries on from page to page.
   Nothing is downloaded until someone presses play. */
import { toast } from "./toast";

export type Track = { src: string; track: string; artist: string };

export type Playing = { track: Track | null; playing: boolean };

const silent: Playing = { track: null, playing: false };

let state = silent;
let audio: HTMLAudioElement | null = null;
const listeners = new Set<() => void>();

function set(next: Playing) {
  state = next;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const playing = () => state;
export const playingOnServer = () => silent;

function element() {
  if (audio) return audio;
  audio = new Audio();
  /* it is the track on repeat */
  audio.loop = true;
  audio.addEventListener("play", () => set({ ...state, playing: true }));
  audio.addEventListener("pause", () => set({ ...state, playing: false }));
  return audio;
}

export function toggle(track: Track) {
  const player = element();
  if (state.track?.src === track.src && !player.paused) {
    player.pause();
    return;
  }
  if (state.track?.src !== track.src || player.error) {
    player.src = track.src;
    set({ track, playing: false });
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.track,
        artist: track.artist,
      });
    }
  }
  player.play().catch((error: unknown) => {
    /* pressing pause before it starts is not a failure */
    if ((error as Error).name === "AbortError") return;
    toast("the track wouldn't play");
  });
}
