/* The runner played frame by frame, against a canvas that only takes notes */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HurdleGame } from "./engine";

let now = 0;
let frame: (() => void) | null = null;
/* every head the runner was drawn with: its centre's height and its radius */
let heads: number[] = [];

beforeEach(() => {
  now = 1000;
  frame = null;
  heads = [];
  vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("window", {
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: false }),
  });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("document", { documentElement: {} });
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "" }));
  vi.stubGlobal("requestAnimationFrame", (next: () => void) => {
    frame = next;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    frame = null;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function play(width = 1200, centres: number[] = []) {
  const ctx = new Proxy(
    {
      arc: (x: number, y: number, r: number) => {
        centres.push(x);
        heads.push(y - r);
      },
      measureText: () => ({ width: 100 }),
    },
    {
      get: (target, key) => Reflect.get(target, key) ?? (() => {}),
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
  const canvas = {
    style: {},
    parentElement: { clientWidth: width },
  } as unknown as HTMLCanvasElement;
  const said: string[] = [];
  const game = new HurdleGame(canvas, ctx, {
    onScore: () => {},
    onAnnounce: (text) => said.push(text),
  });
  const run = (frames: number, ms = 1000 / 60) => {
    for (let i = 0; i < frames && frame; i++) {
      now += ms;
      const next: () => void = frame;
      frame = null;
      next();
    }
  };
  return { game, run, said };
}

describe("hurdle runner", () => {
  it.each([60, 120, 240])("keeps the head in the box at %i Hz", (hz) => {
    const { game, run } = play();
    game.act();
    run(1, 1000 / hz);
    game.act();
    run(hz, 1000 / hz);
    expect(Math.min(...heads)).toBeGreaterThan(2);
  });

  it("always ends a run that never jumps, even on slow frames", () => {
    for (const ms of [1000 / 60, 50]) {
      const { game, run, said } = play();
      game.act();
      run(2000, ms);
      expect(said.at(-1)).toMatch(/^Fell/);
    }
  });

  it("is won at the line by a runner who clears every hurdle", () => {
    const { game, run, said } = play();
    const track = game as unknown as { obs: { x: number }[] };
    game.act();
    for (let i = 0; i < 20_000 && !/^(Fell|Finished)/.test(said.at(-1)!); i++) {
      /* jump when the next hurdle is a few strides off */
      if (track.obs.some((o) => o.x > 56 && o.x < 96)) {
        game.act();
      }
      run(1);
    }
    expect(said.at(-1)).toMatch(/^Finished 5000 metres in [0-9]+:[0-9]{2}[.]$/);
  });

  it.each([1200, 320])(
    "stands the runner just in from the start of a %i px track",
    (width) => {
      const centres: number[] = [];
      play(width, centres);
      expect(centres.at(-1)).toBe(56);
    },
  );

  it("does not restart on a press that lands right after a fall", () => {
    const { game, run, said } = play();
    game.act();
    run(2000);
    game.act();
    expect(said.at(-1)).toMatch(/^Fell/);
    now += 700;
    game.act();
    expect(said.at(-1)).toMatch(/started/);
  });
});
