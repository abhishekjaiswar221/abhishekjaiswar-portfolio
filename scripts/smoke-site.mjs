/* Asks a running copy of the site for its pages and pictures and fails if any of
   them is wrong: node scripts/smoke-site.mjs http://127.0.0.1:8787
   REVALIDATE_SECRET, when set, also checks the admin's rebuild request. */
const base = process.argv[2];
if (!base) {
  console.error("Give the address of the running site.");
  process.exit(1);
}

let failed = 0;
async function expect(path, status, init, type) {
  let got = "no answer";
  let body = "";
  try {
    const response = await fetch(new URL(path, base), {
      ...init,
      signal: AbortSignal.timeout(60_000),
    });
    got = response.status;
    const kind = response.headers.get("content-type") ?? "";
    if (type && !kind.startsWith(type)) got = `${got} ${kind}`;
    body = await response.text();
  } catch (error) {
    got = error.message;
  }
  const good = got === status;
  if (!good) failed++;
  console.log(
    `${good ? "ok  " : "FAIL"} ${got} ${init?.method ?? "GET"} ${path}`,
  );
  return body;
}

/* the local runtime takes a while to start */
for (let tries = 0; tries < 60; tries++) {
  try {
    await fetch(new URL("/robots.txt", base));
    break;
  } catch {
    await new Promise((done) => setTimeout(done, 2000));
  }
}

const home = await expect("/", 200);
for (const path of ["/projects", "/notes", "/links", "/llms.txt"]) {
  await expect(path, 200);
}
await expect("/sitemap.xml", 200);
const notes = await expect("/notes", 200);
const note = notes.match(/href="(\/notes\/[a-z0-9-]+)"/)?.[1];
if (note) await expect(note, 200);
await expect("/notes/no-such-note", 404);

const picture = (url) =>
  `/_next/image?url=${encodeURIComponent(url)}&w=640&q=90`;
const asWebp = { headers: { accept: "image/webp" } };
await expect(picture("/img/globe-static.webp"), 200, asWebp, "image/");
/* a picture uploaded in the admin, when the home page has one */
const upload = decodeURIComponent(home).match(/\/media\/[\w.-]+\.webp/)?.[0];
if (upload) await expect(picture(upload), 200, asWebp, "image/");
else console.log("skip no uploaded picture on the home page");

await expect("/api/revalidate", 401, { method: "POST" });
const secret = process.env.REVALIDATE_SECRET?.trim();
if (secret) {
  await expect("/api/revalidate", 200, {
    method: "POST",
    headers: { authorization: `Bearer ${secret}` },
  });
  await expect("/", 200);
}

process.exit(failed ? 1 : 0);
