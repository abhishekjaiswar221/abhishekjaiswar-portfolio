"use client";

import { useEffect, useRef, useState } from "react";
import { THEME_EVENT } from "@/lib/theme";
import { HurdleGame } from "./engine";

/* The footer's mini game. Space and ↑ only act while the canvas has focus and
   is on screen, so Space still scrolls the page everywhere else. It pauses on
   Escape, blur, a hidden tab or scrolling away. */
export function HurdleRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState("");
  const [status, setStatus] = useState("");
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      setUnsupported(true);
      return;
    }
    const game = new HurdleGame(canvas, ctx, {
      onScore: setScore,
      onAnnounce: setStatus,
    });

    /* measured at key time: the observer's flag can lag a fresh scroll */
    const onScreen = () => {
      const r = canvas.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!onScreen()) return;
      if (e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        /* a held key is one jump, not one after another */
        if (!e.repeat) game.act();
      } else if (e.key === "Escape") {
        game.pause();
      }
    };
    const onPointer = (e: PointerEvent) => {
      e.preventDefault();
      canvas.focus();
      game.act();
    };
    const onBlur = () => game.pause();
    const onVisibility = () => {
      if (document.hidden) game.pause();
    };
    let resizeT = 0;
    const onResize = () => {
      clearTimeout(resizeT);
      resizeT = window.setTimeout(() => game.size(), 120);
    };
    /* the theme's CSS vars settle a moment after the attribute flips */
    let themeT = 0;
    const onTheme = () => {
      clearTimeout(themeT);
      themeT = window.setTimeout(() => game.readColors(), 30);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) return;
        game.pause();
        if (document.activeElement === canvas) canvas.blur();
      },
      { threshold: 0.2 },
    );

    canvas.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener(THEME_EVENT, onTheme);
    window.addEventListener("resize", onResize);
    io.observe(canvas);
    /* the mono font can land after the first draw; redraw once it has */
    void document.fonts.ready.then(() => game.readColors());

    return () => {
      clearTimeout(resizeT);
      clearTimeout(themeT);
      io.disconnect();
      canvas.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener(THEME_EVENT, onTheme);
      window.removeEventListener("resize", onResize);
      game.destroy();
    };
  }, []);

  return (
    <section
      id="game"
      aria-label="Hurdle runner mini game"
      hidden={unsupported}
    >
      <div className="game-head">
        <p className="mono">hurdle runner</p>
        <p className="mono game-score">{score}</p>
      </div>
      <div className="game-wrap">
        <canvas
          ref={canvasRef}
          id="fn-game"
          tabIndex={0}
          aria-label="Hurdle runner: press Space or tap to jump the hurdles"
          aria-describedby="fn-game-help"
        />
      </div>
      <p className="mono game-help" id="fn-game-help">
        click or focus, then space / ↑ to jump · esc to pause
      </p>
      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
