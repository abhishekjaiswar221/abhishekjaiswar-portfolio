"use client";

import { useSyncExternalStore } from "react";

/* Local time in India, e.g. "18:42 IST". Renders a dashed placeholder on the
   server and ticks on the minute in the browser. */

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export const formatIST = (date: Date) => `${fmt.format(date)} IST`;

function subscribe(onTick: () => void) {
  let interval: number | undefined;
  const timeout = window.setTimeout(
    () => {
      onTick();
      interval = window.setInterval(onTick, 60_000);
    },
    60_000 - (Date.now() % 60_000) + 50,
  );
  return () => {
    window.clearTimeout(timeout);
    window.clearInterval(interval);
  };
}

export function Clock() {
  const time = useSyncExternalStore(
    subscribe,
    () => formatIST(new Date()),
    () => "--:-- IST",
  );
  return <span data-clock>{time}</span>;
}
