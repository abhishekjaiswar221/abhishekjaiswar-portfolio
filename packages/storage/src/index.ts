/* Uploaded images and music, kept in a Cloudflare R2 bucket. Both apps serve them at
   /media/<name>, so the addresses saved in the database name no host and the
   bucket needs no public address. */
import { AwsClient } from "aws4fetch";
import { isMediaName, mediaType } from "./media";

export * from "./media";

const FOLDER = "uploads/";

export type StoredFile = { name: string; size: number; uploaded: Date };

const tag = (xml: string, name: string) =>
  xml.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1];

/* One page of R2's XML listing. Anything that isn't an upload of ours is passed
   over, so it can never be offered for deleting. */
function readListing(xml: string) {
  if (!xml.includes("<ListBucketResult")) {
    throw new Error("R2 sent something that is not a file list.");
  }
  const files: StoredFile[] = [];
  for (const [, entry = ""] of xml.matchAll(/<Contents>(.*?)<\/Contents>/gs)) {
    const key = tag(entry, "Key") ?? "";
    const name = key.slice(FOLDER.length);
    if (!key.startsWith(FOLDER) || !isMediaName(name)) continue;
    const uploaded = new Date(tag(entry, "LastModified") ?? "");
    if (Number.isNaN(uploaded.getTime())) {
      throw new Error(`R2 gave no date for ${name}.`);
    }
    files.push({ name, size: Number(tag(entry, "Size") ?? 0), uploaded });
  }
  const more = tag(xml, "IsTruncated") === "true";
  const next = more ? tag(xml, "NextContinuationToken") : undefined;
  if (more && !next) throw new Error("R2 cut the file list short.");
  return { files, next: next?.replaceAll("&amp;", "&") };
}

/* Cloudflare shows the account's ID and its whole S3 address side by side, so
   either one is accepted */
const endpoint = (account: string) =>
  account.startsWith("https://")
    ? new URL(account).origin
    : `https://${account}.r2.cloudflarestorage.com`;

export type StorageConfig = {
  /* the ID, or the S3 address */
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
};

export type Storage = ReturnType<typeof createStorage>;

export function createStorage(
  config: StorageConfig,
  send: typeof fetch = fetch,
) {
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const bucket = `${endpoint(config.accountId)}/${config.bucket}`;
  const ask = async (url: string, init?: RequestInit) =>
    send(await client.sign(url, init));
  const request = (name: string, init?: RequestInit) =>
    ask(`${bucket}/${FOLDER}${name}`, init);

  return {
    async put(name: string, bytes: Uint8Array<ArrayBuffer>) {
      const response = await request(name, {
        method: "PUT",
        headers: { "content-type": mediaType(name) },
        body: bytes,
      });
      if (!response.ok) {
        throw new Error(`R2 refused the upload (${response.status}).`);
      }
    },
    /* a player asks for one stretch of a track at a time */
    get: (name: string, range?: string) =>
      request(name, range ? { headers: { range } } : undefined),
    /* every upload in the bucket, a thousand at a time */
    async list() {
      const files: StoredFile[] = [];
      let next: string | undefined;
      do {
        const query = new URLSearchParams({
          "list-type": "2",
          prefix: FOLDER,
        });
        if (next) query.set("continuation-token", next);
        const response = await ask(`${bucket}?${query}`);
        if (!response.ok) {
          throw new Error(`R2 refused to list the files (${response.status}).`);
        }
        const page = readListing(await response.text());
        files.push(...page.files);
        next = page.next;
      } while (next);
      return files;
    },
    async remove(name: string) {
      if (!isMediaName(name)) throw new Error("That is not an uploaded file.");
      const response = await request(name, { method: "DELETE" });
      if (!response.ok) {
        throw new Error(`R2 refused to delete the file (${response.status}).`);
      }
    },
  };
}

/* null while any setting is missing */
export function storageFromEnv(
  env: Record<string, string | undefined> = process.env,
) {
  const read = (name: string) => env[name]?.trim() ?? "";
  const config = {
    accountId: read("R2_ACCOUNT_ID"),
    accessKeyId: read("R2_ACCESS_KEY_ID"),
    secretAccessKey: read("R2_SECRET_ACCESS_KEY"),
    bucket: read("R2_BUCKET"),
  };
  return Object.values(config).every(Boolean) ? createStorage(config) : null;
}

/* one stretch, from a start, to an end or both */
const RANGE = /^bytes=(?=\d|-\d)\d*-\d*$/;

/* The answer to GET /media/<name>. `shared` lets caches between the site and
   its visitors keep a copy. `range` is the request's own Range header. */
export async function serveMedia(
  storage: Storage | null,
  name: string,
  { shared = true, range }: { shared?: boolean; range?: string | null } = {},
) {
  const missing = () => new Response("Not found", { status: 404 });
  if (!isMediaName(name)) return missing();
  if (!storage) {
    console.error("A file was asked for, but the R2 settings are not set.");
    return missing();
  }
  const found = await storage.get(
    name,
    range && RANGE.test(range) ? range : undefined,
  );
  if (found.status === 404) return missing();
  /* a stretch that starts after the end */
  if (found.status === 416) return new Response(null, { status: 416 });
  if (!found.ok) {
    console.error(`R2 could not give back ${name} (${found.status}).`);
    return new Response("File unavailable", { status: 502 });
  }
  const headers = new Headers({
    "content-type": mediaType(name),
    "x-content-type-options": "nosniff",
    "cache-control": `${shared ? "public" : "private"}, max-age=31536000, immutable`,
    "accept-ranges": "bytes",
  });
  for (const header of ["content-length", "content-range"]) {
    const value = found.headers.get(header);
    if (value) headers.set(header, value);
  }
  return new Response(found.body, { status: found.status, headers });
}
