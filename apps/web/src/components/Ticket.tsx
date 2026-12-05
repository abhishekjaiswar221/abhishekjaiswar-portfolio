import { Fragment, type HTMLAttributes } from "react";
import { Equaliser } from "@/components/player/Equaliser";
import { PlayButton } from "@/components/player/PlayButton";
import type { Settings, TicketItem } from "@/lib/data/types";
import { isTrackLine, playable, withTrack } from "@/lib/track";

/* The "now playing" ticket: an equaliser then label · value pairs split by
   slashes. Used by the hero and the links card. Extra props (data-reveal and
   the like) go on the <p>. The "now playing" line shows the track on repeat,
   with a button when there is music for it. */
export function Ticket({
  items,
  listening,
  className,
  ...rest
}: {
  items: TicketItem[];
  listening: Settings["listening"];
} & HTMLAttributes<HTMLParagraphElement>) {
  /* a "now playing" line with no track saved has nothing to say */
  const lines = withTrack(items, listening).filter((item) => item.value);
  const track = lines.some(isTrackLine) ? playable(listening) : undefined;

  if (lines.length === 0) return null;

  return (
    <p className={className ? `ticket ${className}` : "ticket"} {...rest}>
      <Equaliser src={track?.src} />
      {lines.map((item, i) => (
        <Fragment key={item.label}>
          {i > 0 && (
            <span className="sep" aria-hidden="true">
              /
            </span>
          )}
          <span>
            {item.label} · <b>{item.value}</b>
            {item.after && ` ${item.after}`}
            {track && isTrackLine(item) && <PlayButton track={track} />}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
