"use client";

import { type CSSProperties, useRef } from "react";
import type { Tool } from "@/lib/data/types";

/* An icon tile whose name tag shows on hover or focus. Before it shows, the tag
   is nudged sideways if it would run off either edge of the screen. */
export function StackTile({ tool }: { tool: Tool }) {
  const tile = useRef<HTMLSpanElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  function place() {
    if (!tile.current || !tag.current) return;
    const box = tile.current.getBoundingClientRect();
    const half = tag.current.offsetWidth / 2;
    const mid = box.left + box.width / 2;
    const edge = 8;
    const right = document.documentElement.clientWidth - edge;
    const nudge =
      Math.max(0, edge - (mid - half)) - Math.max(0, mid + half - right);
    tag.current.style.setProperty("--nudge", `${nudge}px`);
  }

  return (
    <li onPointerEnter={place}>
      <span
        ref={tile}
        className="stack-tile"
        tabIndex={0}
        onFocus={place}
        style={
          {
            "--brand": tool.brand,
            "--brand-dark": tool.brandDark,
          } as CSSProperties
        }
      >
        <svg viewBox={tool.viewBox} aria-hidden="true" focusable="false">
          {tool.paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        <span ref={tag} className="stack-name">
          {tool.name}
        </span>
      </span>
    </li>
  );
}
