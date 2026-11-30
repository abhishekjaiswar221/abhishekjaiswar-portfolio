"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { initReveal, REVEAL_SELECTOR } from "@/lib/reveal";

/* Starts the reveal motion for each page. The head script set `js` (start
   states on); React may have reset <html>'s classes since, so it is restored
   here before the page paints, then `motion-ready` keeps it on for good. If
   anything throws, the start states are dropped so nothing stays hidden. */
export function Motion() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const root = document.documentElement;
    try {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        root.classList.add("reduced-motion");
      }
      root.classList.add("js");
      const stop = initReveal();
      root.classList.add("motion-ready");
      return stop;
    } catch (e) {
      console.warn("[motion]", e);
      root.classList.remove("js");
      document
        .querySelectorAll(REVEAL_SELECTOR)
        .forEach((el) => el.classList.add("is-in"));
    }
  }, [pathname]);

  return null;
}
