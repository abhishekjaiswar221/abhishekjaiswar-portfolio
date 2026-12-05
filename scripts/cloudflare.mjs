/* Builds the app in the current folder for Cloudflare, then previews or deploys
   it if asked: node ../../scripts/cloudflare.mjs build|preview|deploy

   OpenNext copies every setting from the .env files into the Worker as a
   fallback. They are emptied here, so this PC's secrets are not uploaded and a
   deployed app reads only the settings made on Cloudflare. */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const step = process.argv[2];
if (!["build", "preview", "deploy"].includes(step)) {
  console.error("Say build, preview or deploy.");
  process.exit(1);
}

const links = fileURLToPath(new URL("windows-links.cjs", import.meta.url));
const env = {
  ...process.env,
  NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --require "${links.replaceAll("\\", "/")}"`,
};

function openNext(command) {
  const { status } = spawnSync(`opennextjs-cloudflare ${command}`, {
    stdio: "inherit",
    shell: true,
    env,
  });
  if (status !== 0) process.exit(status ?? 1);
}

openNext("build");
writeFileSync(
  ".open-next/cloudflare/next-env.mjs",
  ["production", "development", "test"]
    .map((mode) => `export const ${mode} = {};\n`)
    .join(""),
);
if (step !== "build") openNext(step);
