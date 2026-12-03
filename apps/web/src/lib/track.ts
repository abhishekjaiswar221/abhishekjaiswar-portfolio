/* The track on repeat: where the ticket names it, and its music if there is
   any. It is set in one place, the admin's Listening setting. */
import type { Settings, TicketItem } from "./data/types";
import type { Track } from "./player";

type Listening = Settings["listening"];

export function playable({
  audio,
  track,
  artist,
}: Listening): Track | undefined {
  return audio ? { src: audio, track, artist } : undefined;
}

export const isTrackLine = (item: TicketItem) =>
  item.label.trim().toLowerCase() === "now playing";

/* the ticket's "now playing" line follows the setting, whatever it was typed
   with */
export const withTrack = (items: TicketItem[], { track }: Listening) =>
  items.map((item) => (isTrackLine(item) ? { ...item, value: track } : item));
