/* Reveal motion, ported from design/js/core.js: elements settle in (data-reveal),
   headline lines rise (data-reveal-lines), text decodes (data-decode) and numbers
   count up (data-count), each once, when they scroll into view. */

export const REVEAL_SELECTOR =
  "[data-reveal],[data-reveal-lines],[data-decode],[data-count]";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789·:/<>";
const numFmt = new Intl.NumberFormat("en-IN");
const played = new WeakSet<Element>();

export function prefersReducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scramble(el: HTMLElement, text: string) {
  if (prefersReducedMotion()) {
    el.textContent = text;
    return;
  }
  let f = 0;
  const total = text.length * 2 + 6;
  el.setAttribute("data-decoding", "");
  // screen readers get the final text; the random glyphs are visual only
  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "visually-hidden";
  sr.textContent = text;
  const vis = document.createElement("span");
  vis.setAttribute("aria-hidden", "true");
  el.append(sr, vis);
  const t = setInterval(() => {
    f++;
    let out = "";
    for (let i = 0; i < text.length; i++) {
      out +=
        text[i] === " " || i * 2 < f - 6
          ? text[i]
          : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    vis.textContent = out;
    if (f >= total) {
      clearInterval(t);
      el.textContent = text;
      el.removeAttribute("data-decoding");
    }
  }, 28);
}

function countUp(el: HTMLElement, to: number) {
  const suffix = el.getAttribute("data-suffix") ?? "";
  if (prefersReducedMotion()) {
    el.textContent = numFmt.format(to) + suffix;
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / 1200);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = numFmt.format(Math.round(to * e)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  step(start);
}

const delayOf = (el: Element) => Number(el.getAttribute("data-delay")) || 0;

function arm(el: HTMLElement) {
  const d = delayOf(el);
  if (d) el.style.setProperty("--d", String(d));
  if (el.hasAttribute("data-reveal-lines")) {
    el.querySelectorAll<HTMLElement>(".line > span").forEach((s, i) =>
      s.style.setProperty("--i", String(i)),
    );
  }
}

function play(el: HTMLElement) {
  if (played.has(el)) return;
  played.add(el);
  el.classList.add("is-in");
  const d = delayOf(el);
  if (el.hasAttribute("data-decode")) {
    setTimeout(
      () => scramble(el, el.getAttribute("data-text") ?? el.textContent ?? ""),
      d,
    );
  }
  if (el.hasAttribute("data-count")) {
    setTimeout(
      () => countUp(el, Number(el.getAttribute("data-count")) || 0),
      d + 150,
    );
  }
}

/* Arms every not-yet-played element on the page and plays each as it enters the
   viewport. Returns a cleanup that stops observing. */
export function initReveal(): () => void {
  const root = document.documentElement;
  const els = Array.from(
    document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
  ).filter((el) => !played.has(el));

  if (prefersReducedMotion()) {
    root.classList.add("reduced-motion");
    els.forEach((el) => {
      played.add(el);
      el.classList.add("is-in");
    });
    return () => {};
  }
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => {
      arm(el);
      play(el);
    });
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          io.unobserve(en.target);
          play(en.target as HTMLElement);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
  );
  els.forEach((el) => {
    arm(el);
    io.observe(el);
  });
  return () => io.disconnect();
}
