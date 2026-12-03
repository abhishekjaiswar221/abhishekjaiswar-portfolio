/* The track on repeat, when there is music to go with it */
import type { Settings } from "./data/types";
import type { Track } from "./player";

export function playable({
  audio,
  track,
  artist,
}: Settings["listening"]): Track | undefined {
  return audio ? { src: audio, track, artist } : undefined;
}
