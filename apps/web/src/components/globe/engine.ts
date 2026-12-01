import createGlobe, { type COBEOptions, type Globe } from "cobe";
import type { Pin } from "@/lib/data/types";
import { focusPhi, type Located, ME, nearMe, project } from "@/lib/globe";
import { getTheme, THEME_EVENT } from "@/lib/theme";

/* The live WebGL globe: drag or arrow keys spin it, pins fly into view, and the
   "me"/"you" labels and the open pin card follow their places as it turns.
   It only animates while on screen and goes idle when nothing moves. */

type Parts = {
  stage: HTMLElement;
  /* an empty element React leaves alone: cobe wraps its canvas in a div of its
     own, which must not happen to a node React renders */
  mount: HTMLElement;
  labels: HTMLElement;
  card: HTMLElement;
  pins: Pin[];
  /* WebGL died mid-visit: the component swaps back to the static image */
  onFail: () => void;
};

export type GlobeEngine = {
  setYou: (you: Located | null) => void;
  fly: (i: number) => void;
  destroy: () => void;
};

function reduced() {
  return document.documentElement.classList.contains("reduced-motion");
}

function colors(): Partial<COBEOptions> {
  return getTheme() === "dark"
    ? {
        dark: 1,
        diffuse: 1.3,
        mapBrightness: 5.5,
        mapBaseBrightness: 0,
        baseColor: [0.3, 0.28, 0.25],
        markerColor: [1, 0.83, 0.23],
        glowColor: [0.1, 0.098, 0.09],
        arcColor: [1, 0.83, 0.23],
      }
    : {
        dark: 0,
        diffuse: 1.05,
        mapBrightness: 6,
        mapBaseBrightness: 0.05,
        baseColor: [0.98, 0.96, 0.91],
        markerColor: [0.14, 0.27, 0.85],
        glowColor: [0.94, 0.92, 0.89],
        arcColor: [0.14, 0.27, 0.85],
      };
}

export function hasWebGL() {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
  if (!gl) return false;
  // release the probe's context so the page holds only the globe's
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

export function startGlobe({
  stage,
  mount,
  labels,
  card,
  pins,
  onFail,
}: Parts): GlobeEngine {
  const s = {
    phi: focusPhi(ME.lat, ME.lon) - 0.35,
    theta: 0.28,
    vphi: 0,
    auto: true,
    dragging: false,
    target: null as number | null,
    you: null as Located | null,
    active: null as number | null,
    size: stage.clientWidth || 400,
    inView: false,
    raf: 0,
  };
  let globe: Globe | null = null;
  const canvas = document.createElement("canvas");
  canvas.id = "fn-globe-canvas";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "Interactive globe. Drag or use the arrow keys to spin it.",
  );
  mount.replaceChildren(canvas);
  const off: (() => void)[] = [];

  function on<K extends keyof HTMLElementEventMap>(
    el: HTMLElement | Document | Window,
    type: K | string,
    fn: (e: HTMLElementEventMap[K]) => void,
  ) {
    el.addEventListener(type, fn as EventListener);
    off.push(() => el.removeEventListener(type, fn as EventListener));
  }

  function markers() {
    const m = pins.map((p) => ({
      location: [p.lat, p.lon] as [number, number],
      size: 0.035,
    }));
    m.push({ location: [ME.lat, ME.lon], size: 0.08 });
    if (s.you) m.push({ location: [s.you.lat, s.you.lon], size: 0.07 });
    return m;
  }
  function arcs() {
    if (!s.you || s.you.source !== "ip" || nearMe(s.you)) return [];
    return [
      {
        from: [s.you.lat, s.you.lon] as [number, number],
        to: [ME.lat, ME.lon] as [number, number],
      },
    ];
  }

  function label(key: string, text: string) {
    let el = labels.querySelector<HTMLElement>(`[data-label="${key}"]`);
    if (!el) {
      el = document.createElement("span");
      el.className = `globe-label globe-label--${key}`;
      el.dataset.label = key;
      labels.appendChild(el);
    }
    el.textContent = text;
    return el;
  }

  function placeLabels() {
    const items = [
      { key: "me", lat: ME.lat, lon: ME.lon, text: `me · ${ME.city}` },
    ];
    const you = s.you;
    if (you && you.source === "ip" && !nearMe(you)) {
      items.push({
        key: "you",
        lat: you.lat,
        lon: you.lon,
        text: `you${you.city ? ` · ${you.city}` : ""}`,
      });
    } else {
      labels.querySelector('[data-label="you"]')?.remove();
    }
    for (const it of items) {
      const el = label(it.key, it.text);
      const p = project(it.lat, it.lon, s.phi, s.theta, s.size);
      el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
      el.hidden = !p.visible;
    }
    const pin = s.active === null ? undefined : pins[s.active];
    if (pin && !card.hidden) {
      const q = project(pin.lat, pin.lon, s.phi, s.theta, s.size);
      // keep the card 8px inside the screen on narrow phones
      const base = stage.getBoundingClientRect().left + card.offsetLeft;
      const x = Math.max(
        8 - base,
        Math.min(
          q.x,
          document.documentElement.clientWidth - 8 - card.offsetWidth - base,
        ),
      );
      card.style.transform = `translate(${x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
      card.classList.toggle("is-behind", !q.visible);
    }
  }

  function fail() {
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    globe = null;
    card.style.transform = "";
    card.classList.remove("is-behind");
    onFail();
  }

  /* apply the current rotation; false if WebGL has died */
  function turn() {
    if (!globe) return false;
    try {
      globe.update({ phi: s.phi, theta: s.theta });
    } catch {
      fail();
      return false;
    }
    placeLabels();
    return true;
  }

  function frame() {
    s.raf = 0;
    if (s.target !== null) {
      const d = ((s.target - s.phi + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
      if (Math.abs(d) < 0.002) s.target = null;
      else s.phi += d * 0.12;
    } else if (!s.dragging) {
      if (Math.abs(s.vphi) > 0.0005) {
        s.phi += s.vphi;
        s.vphi *= 0.95;
      } else if (s.auto && !reduced()) s.phi += 0.0025;
    }
    if (!turn()) return;
    // idle (no spin, inertia, fly-to or drag): stop until kick() is called
    const moving =
      s.target !== null ||
      s.dragging ||
      Math.abs(s.vphi) > 0.0005 ||
      (s.auto && !reduced());
    if (s.inView && moving) s.raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!s.raf && globe) s.raf = requestAnimationFrame(frame);
  }

  try {
    globe = createGlobe(canvas, {
      ...(colors() as COBEOptions),
      devicePixelRatio: Math.min(2, window.devicePixelRatio || 1),
      width: s.size,
      height: s.size,
      phi: s.phi,
      theta: s.theta,
      mapSamples: 16000,
      markers: markers(),
      arcs: arcs(),
      arcWidth: 0.6,
      arcHeight: 0.25,
      markerElevation: 0.01,
    });
    canvas.style.width = `${s.size}px`;
    canvas.style.height = `${s.size}px`;
  } catch {
    globe = null;
    onFail();
  }

  if (globe) {
    let lastX = 0;
    let lastY = 0;
    on(canvas, "webglcontextlost", (e: Event) => {
      e.preventDefault();
      fail();
    });
    on(canvas, "pointerdown", (e: PointerEvent) => {
      s.dragging = true;
      s.auto = false;
      s.target = null;
      s.vphi = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
      canvas.classList.add("is-grabbing");
    });
    on(canvas, "pointermove", (e: PointerEvent) => {
      if (!s.dragging) return;
      const k = 4 / (s.size || 400);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      s.phi += dx * k;
      s.vphi = dx * k;
      s.theta = Math.max(-0.6, Math.min(0.8, s.theta + dy * k));
      turn();
    });
    const end = () => {
      s.dragging = false;
      canvas.classList.remove("is-grabbing");
      kick();
    };
    on(canvas, "pointerup", end);
    on(canvas, "pointercancel", end);
    on(canvas, "keydown", (e: KeyboardEvent) => {
      const step = (
        {
          ArrowLeft: [-0.15, 0],
          ArrowRight: [0.15, 0],
          ArrowUp: [0, -0.1],
          ArrowDown: [0, 0.1],
        } as Record<string, [number, number]>
      )[e.key];
      if (!step) return;
      e.preventDefault();
      s.auto = false;
      s.target = null;
      s.vphi = 0;
      s.phi += step[0];
      s.theta = Math.max(-0.6, Math.min(0.8, s.theta + step[1]));
      turn();
    });
    on(document, THEME_EVENT, () => globe?.update(colors()));

    let resizeT = 0;
    on(window, "resize", () => {
      clearTimeout(resizeT);
      resizeT = window.setTimeout(() => {
        const size = stage.clientWidth || s.size;
        if (Math.abs(size - s.size) < 2) return;
        s.size = size;
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
        globe?.update({ width: size, height: size });
        placeLabels();
      }, 120);
    });
    off.push(() => clearTimeout(resizeT));

    // only animate while visible
    const io = new IntersectionObserver(([en]) => {
      s.inView = !!en?.isIntersecting;
      if (s.inView) kick();
    });
    io.observe(stage);
    off.push(() => io.disconnect());
    turn();
  }

  return {
    setYou(you) {
      s.you = you;
      globe?.update({ markers: markers(), arcs: arcs() });
      placeLabels();
    },
    fly(i) {
      const pin = pins[i];
      if (!pin) return;
      s.active = i;
      s.auto = false;
      s.vphi = 0;
      s.target = focusPhi(pin.lat, pin.lon);
      kick();
    },
    destroy() {
      cancelAnimationFrame(s.raf);
      for (const fn of off) fn();
      globe?.destroy();
      globe = null;
      mount.replaceChildren();
      labels.replaceChildren();
    },
  };
}
