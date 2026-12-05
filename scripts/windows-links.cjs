/* Preloaded for Cloudflare builds on Windows. OpenNext links pnpm's folders
   before the folders they point at are copied, and Windows then guesses "file
   link", which can't be read. Every link it makes this way is to a folder. */
const fs = require("node:fs");
const path = require("node:path");

if (process.platform === "win32") {
  const symlinkSync = fs.symlinkSync;
  fs.symlinkSync = (target, link, type) =>
    symlinkSync(
      type ? target : path.resolve(path.dirname(String(link)), String(target)),
      link,
      type ?? "junction",
    );
  require("node:module").syncBuiltinESMExports();
}
