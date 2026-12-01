import { Fragment, type HTMLAttributes } from "react";
import type { TicketItem } from "@/lib/data/types";

/* The "now playing" ticket: an equaliser then label · value pairs split by
   slashes. Used by the hero and the links card. Extra props (data-reveal and
   the like) go on the <p>. */
export function Ticket({
  items,
  className,
  ...rest
}: { items: TicketItem[] } & HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={className ? `ticket ${className}` : "ticket"} {...rest}>
      <span className="eq" aria-hidden="true">
        <b />
        <b />
        <b />
        <b />
      </span>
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
          </span>
        </Fragment>
      ))}
    </p>
  );
}
