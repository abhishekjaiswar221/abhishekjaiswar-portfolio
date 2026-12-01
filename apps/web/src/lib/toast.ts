/* A single status toast at the bottom of the screen, shared by the copy button
   and the command menu. Created on first use and kept in the body, outside
   React, so any client code can call it. */
let el: HTMLDivElement | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

export function toast(message: string) {
  if (!el || !document.body.contains(el)) {
    el = document.createElement("div");
    el.className = "toast mono";
    el.setAttribute("role", "status");
    el.hidden = true;
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (el) el.hidden = true;
  }, 2200);
}
