/* Hurdle runner, ported from design/js/game.js. A stick runner on a track
   jumps the hurdles; the score is distance in metres, and the run is won at
   a 5K finish line. It never starts on its own, and all state lives here, outside React, so frames never re-render. */
import { prefersReducedMotion } from "@/lib/reveal";

const KEY = "fn-best";
/* tall enough that the runner's head stays inside at the top of a jump */
const H = 160;
const GROUND = 132;
/* the runner stands mid-track, but on a narrow one moves back so there is
   still this much room to see a hurdle coming */
const AHEAD = 360;
const EDGE = 56;
const FINISH_M = 5000;
/* the track is drawn at 10 pixels a metre */
const FINISH = FINISH_M * 10;
/* clear ground between the last hurdle and the line */
const RUN_IN = 160;
const FONT = '12px "DM Mono", monospace';
/* pixels a 60Hz frame: past this a hurdle can't be reacted to */
const MAX_SPEED = 8;
/* frames between hurdles at the least; a jump lasts about 30 */
const MIN_GAP = 48;
/* a press still meant as a jump mustn't wipe the result of a fall */
const RESTART_MS = 600;

type Hurdle = { x: number; w: number; h: number };
type Colors = Record<"ink" | "muted" | "hl" | "accent", string>;

export type GameHooks = {
  onScore: (text: string) => void;
  onAnnounce: (text: string) => void;
};

function readBest() {
  try {
    const v = parseInt(localStorage.getItem(KEY) ?? "", 10);
    /* a best from when the run had no end is held to the finish */
    return Number.isFinite(v) && v > 0 ? Math.min(v, FINISH_M) : 0;
  } catch {
    return 0;
  }
}

function saveBest(v: number) {
  try {
    localStorage.setItem(KEY, String(v));
  } catch {
    /* storage unavailable: the best lasts this session only */
  }
}

export class HurdleGame {
  private raf = 0;
  private W = 600;
  /* where the runner stands */
  private rx = EDGE;
  private C: Colors = {
    ink: "#191817",
    muted: "#6B665E",
    hl: "#FFD43B",
    accent: "#2346D8",
  };
  private running = false;
  private over = false;
  private won = false;
  private dist = 0;
  private score = 0;
  private best = readBest();
  private y = 0;
  private vy = 0;
  private obs: Hurdle[] = [];
  private speed = 4;
  private next = 70;
  private t = 0;
  private last = 0;
  private fellAt = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private hooks: GameHooks,
  ) {
    this.paintScore();
    this.readColors();
    this.size();
  }

  /* theme colours are read once and again on a theme change, never per frame */
  readColors() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb;
    this.C = {
      ink: v("--ink", "#191817"),
      muted: v("--ink-3", "#6B665E"),
      hl: v("--hl", "#FFD43B"),
      accent: v("--accent", "#2346D8"),
    };
    this.draw();
  }

  size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = Math.max(280, this.canvas.parentElement?.clientWidth ?? 600);
    this.canvas.width = this.W * dpr;
    this.canvas.height = H * dpr;
    this.canvas.style.width = `${this.W}px`;
    this.canvas.style.height = `${H}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rx = Math.round(Math.max(EDGE, Math.min(this.W / 2, this.W - AHEAD)));
    /* hurdles already on the track keep their distance from the runner */
    for (const o of this.obs) o.x += rx - this.rx;
    this.rx = rx;
    this.draw();
  }

  private paintScore() {
    this.hooks.onScore(`${this.score} of ${FINISH_M} m · best ${this.best} m`);
  }

  private runner(x: number, groundY: number, phase: number, fallen: boolean) {
    const { ctx } = this;
    const head = groundY - 34;
    const a = phase ? 1 : -1;
    ctx.strokeStyle = fallen ? this.C.accent : this.C.ink;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, head - 6, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, head);
    ctx.lineTo(x - 2, head + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 1, head + 5);
    ctx.lineTo(x + 8 * a, head + 12);
    ctx.moveTo(x - 1, head + 5);
    ctx.lineTo(x - 8 * a, head + 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 2, head + 16);
    ctx.lineTo(x + 7 * a, groundY);
    ctx.moveTo(x - 2, head + 16);
    ctx.lineTo(x - 7 * a, groundY - (this.y > 0 ? 6 : 0));
    ctx.stroke();
  }

  private hurdle(o: Hurdle) {
    const { ctx } = this;
    ctx.strokeStyle = this.C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x, GROUND);
    ctx.lineTo(o.x, GROUND - o.h);
    ctx.moveTo(o.x + o.w, GROUND);
    ctx.lineTo(o.x + o.w, GROUND - o.h);
    ctx.stroke();
    ctx.fillStyle = this.C.hl;
    ctx.fillRect(o.x - 2, GROUND - o.h - 3, o.w + 4, 6);
    ctx.strokeRect(o.x - 2, GROUND - o.h - 3, o.w + 4, 6);
  }

  /* a chequered post, with its name under the track */
  private finishLine(x: number) {
    const { ctx } = this;
    for (let row = 0; row < 12; row++) {
      ctx.fillStyle = row % 2 ? this.C.hl : this.C.ink;
      ctx.fillRect(x, GROUND - 72 + row * 6, 6, 6);
      ctx.fillStyle = row % 2 ? this.C.ink : this.C.hl;
      ctx.fillRect(x + 6, GROUND - 72 + row * 6, 6, 6);
    }
    ctx.fillStyle = this.C.ink;
    ctx.fillText("finish", x - 15, GROUND + 20);
    ctx.fillStyle = this.C.muted;
  }

  /* time on the track in 60Hz frames, so pauses don't count */
  private time() {
    const s = Math.round(this.t / 60);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  private draw() {
    const { ctx, W } = this;
    ctx.clearRect(0, 0, W, H);
    /* track: the ground line and a lane mark every 12 m */
    ctx.strokeStyle = this.C.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, GROUND + 0.5);
    ctx.lineTo(W, GROUND + 0.5);
    ctx.stroke();
    ctx.fillStyle = this.C.muted;
    ctx.font = FONT;
    const step = 120;
    /* marks are measured from the runner, so they agree with the score */
    for (let x = ((this.rx - this.dist) % step) - step; x < W; x += step) {
      const m = Math.round((this.dist + x - this.rx) / 10);
      /* the marks stop short of the line, which has its own name */
      if (m < 0 || m > FINISH_M - 12) continue;
      ctx.fillRect(Math.round(x), GROUND + 4, 14, 2);
      ctx.fillText(`${m} m`, Math.round(x) + 2, GROUND + 20);
    }
    /* drawn a little back, so the winner stands clear of it */
    const line = this.rx - 24 + FINISH - this.dist;
    if (line < W) this.finishLine(line);
    this.obs.forEach((o) => this.hurdle(o));
    const still = !this.running || prefersReducedMotion();
    this.runner(
      this.rx,
      GROUND - this.y,
      still ? 0 : Math.floor(this.t / 6) % 2,
      this.over && !this.won,
    );
    if (this.running) return;
    ctx.fillStyle = this.C.ink;
    const msg = this.over
      ? `${this.won ? `finished ${FINISH_M} m in ${this.time()}` : `fell at ${this.score} m`} · space or tap to go again`
      : this.t
        ? "paused · space or tap to resume"
        : "space or tap to start running";
    const lines =
      ctx.measureText(msg).width > W - 16 ? msg.split(" · ") : [msg];
    lines.forEach((line, i) => {
      const w = ctx.measureText(line).width;
      /* centred, or beside a runner who is paused mid-jump up there */
      const beside = this.rx + 20;
      const x =
        this.y > 0 && beside + w <= W - 8 ? beside : Math.max(8, W / 2 - w / 2);
      ctx.fillText(line, x, 34 - (lines.length - 1 - i) * 18);
    });
  }

  private step = () => {
    this.raf = 0;
    if (!this.running) return;
    /* advance in 60Hz frames so a 120Hz screen doesn't run twice as fast */
    const now = performance.now();
    const k = this.last ? Math.min(3, (now - this.last) / (1000 / 60)) : 1;
    this.last = now;
    /* a late frame is played in small steps, so no hurdle skips past */
    const steps = Math.max(1, Math.ceil(k));
    for (let i = 0; i < steps; i++) {
      const hit = this.advance(k / steps);
      if (hit || this.dist >= FINISH) {
        this.end(!hit);
        return;
      }
    }
    this.draw();
    this.raf = requestAnimationFrame(this.step);
  };

  /* moves the game on by k frames; true when the runner hits a hurdle */
  private advance(k: number) {
    this.t += k;
    this.speed = Math.min(
      MAX_SPEED,
      4 * Math.pow(1.03, Math.floor(this.score / 50)),
    );
    this.dist += this.speed * k;
    const was = this.score;
    this.score = Math.floor(this.dist / 10);
    if (this.score !== was) this.paintScore();
    this.vy -= 0.7 * k;
    this.y = Math.max(0, this.y + this.vy * k);
    if (this.y === 0) this.vy = 0;
    this.next -= k;
    /* a new hurdle starts off screen; none so late that it crowds the line */
    const place = this.dist + this.W + 10 - this.rx;
    if (this.next <= 0 && place < FINISH - RUN_IN) {
      this.obs.push({
        x: this.W + 10,
        w: 12,
        h: 18 + Math.round(Math.random() * 10),
      });
      this.next = Math.max(
        MIN_GAP,
        60 +
          Math.round(Math.random() * 60) -
          Math.min(25, Math.floor(this.score / 20)),
      );
    }
    for (const o of this.obs) o.x -= this.speed * k;
    this.obs = this.obs.filter((o) => o.x > -30);
    /* collision: the runner's feet against the hurdle's bar and posts */
    const feet = GROUND - this.y;
    return this.obs.some(
      (o) =>
        this.rx + 6 > o.x && this.rx - 6 < o.x + o.w && feet > GROUND - o.h + 2,
    );
  }

  private stopFrame() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  start() {
    if (this.running) return;
    if (this.over || !this.t) {
      this.over = false;
      this.won = false;
      this.dist = 0;
      this.score = 0;
      this.obs = [];
      this.y = 0;
      this.vy = 0;
      this.next = 50;
      this.t = 0;
      this.paintScore();
    }
    this.running = true;
    this.last = 0;
    this.hooks.onAnnounce(
      "Hurdle runner started. Press Space to jump, Escape to pause.",
    );
    if (!this.raf) this.raf = requestAnimationFrame(this.step);
  }

  pause() {
    if (!this.running) return;
    this.running = false;
    this.stopFrame();
    this.paintScore();
    this.hooks.onAnnounce(`Paused at ${this.score} metres.`);
    this.draw();
  }

  private end(won: boolean) {
    this.running = false;
    this.over = true;
    this.won = won;
    if (won) {
      this.dist = FINISH;
      this.score = FINISH_M;
      /* shown standing at the line, even if it was crossed mid-jump */
      this.y = 0;
      this.vy = 0;
    }
    this.fellAt = performance.now();
    this.stopFrame();
    if (this.score > this.best) {
      this.best = this.score;
      saveBest(this.best);
    }
    this.paintScore();
    this.hooks.onAnnounce(
      won
        ? `Finished ${FINISH_M} metres in ${this.time()}.`
        : `Fell at ${this.score} metres. Best ${this.best} metres.`,
    );
    this.draw();
  }

  /* Space, ↑ or a tap: start when stopped, jump when running */
  act() {
    if (this.running) {
      if (this.y === 0) this.vy = 10.5;
      return;
    }
    if (this.over && performance.now() - this.fellAt < RESTART_MS) return;
    this.start();
  }

  destroy() {
    this.running = false;
    this.stopFrame();
  }
}
