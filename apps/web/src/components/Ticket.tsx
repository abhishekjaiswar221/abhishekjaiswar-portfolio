import { Fragment, type HTMLAttributes } from "react";
import { Equaliser } from "@/components/player/Equaliser";
import { PlayButton } from "@/components/player/PlayButton";
import type { TicketItem } from "@/lib/data/types";
import type { Track } from "@/lib/player";

/* The "now playing" ticket: an equaliser then label · value pairs split by
   slashes. Used by the hero and the links card. Extra props (data-reveal and
   the like) go on the <p>. The line naming `track` gets a button that plays
   it. */
export function Ticket({
  items,
  track,
  className,
  ...rest
}: {
  items: TicketItem[];
  track?: Track;
} & HTMLAttributes<HTMLParagraphElement>) {
  const title = track?.track.toLowerCase();
  const heard = items.some((item) => item.value.toLowerCase() === title);

  return (
    <p className={className ? `ticket ${className}` : "ticket"} {...rest}>
      <Equaliser src={heard ? track?.src : undefined} />
      {items.map((item, i) => (
        <Fragment key={item.label}>
          {i > 0 && (
            <span className="sep" aria-hidden="true">
              /
            </span>
          )}
          <span>
            {item.label} · <b>{item.value}</b>
            {item.after && ` ${item.after}`}
            {track && item.value.toLowerCase() === title && (
              <PlayButton track={track} />
            )}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
