/* The Worker's entry. It is OpenNext's own, with one fix: its image resizer looks
   for a local picture only among the static files, and pictures uploaded in the
   admin are served by the app at /media/. */
import openNext from "./.open-next/worker.js";

export { DOQueueHandler } from "./.open-next/worker.js";

const worker = {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname !== "/_next/image") return openNext.fetch(request, env, ctx);

    const ASSETS = {
      fetch(input) {
        const url = new URL(input);
        return url.pathname.startsWith("/media/")
          ? openNext.fetch(new Request(url), env, ctx)
          : env.ASSETS.fetch(url);
      },
    };
    return openNext.fetch(request, { ...env, ASSETS }, ctx);
  },
};

export default worker;
