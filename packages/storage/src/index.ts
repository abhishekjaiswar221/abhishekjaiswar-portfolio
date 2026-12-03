/* Uploaded images, kept in a Cloudflare R2 bucket. Both apps serve them at
   /media/<name>, so the addresses saved in the database name no host and the
   bucket needs no public address. */
import { AwsClient } from "aws4fetch";
import { isMediaName } from "./media";

export * from "./media";

const FOLDER = "uploads/";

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
  const address = (name: string) =>
    `${endpoint(config.accountId)}/${config.bucket}/${FOLDER}${name}`;
  const request = async (name: string, init?: RequestInit) =>
    send(await client.sign(address(name), init));

  return {
    async put(name: string, bytes: Uint8Array<ArrayBuffer>) {
      const response = await request(name, {
        method: "PUT",
        headers: { "content-type": "image/webp" },
        body: bytes,
      });
      if (!response.ok) {
        throw new Error(`R2 refused the upload (${response.status}).`);
      }
    },
    get: (name: string) => request(name),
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

/* The answer to GET /media/<name>. `shared` lets caches between the site and
   its visitors keep a copy. */
export async function serveMedia(
  storage: Storage | null,
  name: string,
  { shared = true } = {},
) {
  const missing = () => new Response("Not found", { status: 404 });
  if (!isMediaName(name)) return missing();
  if (!storage) {
    console.error("An image was asked for, but the R2 settings are not set.");
    return missing();
  }
  const found = await storage.get(name);
  if (found.status === 404) return missing();
  if (!found.ok) {
    console.error(`R2 could not give back ${name} (${found.status}).`);
    return new Response("Image unavailable", { status: 502 });
  }
  return new Response(found.body, {
    headers: {
      "content-type": "image/webp",
      "x-content-type-options": "nosniff",
      "cache-control": `${shared ? "public" : "private"}, max-age=31536000, immutable`,
    },
  });
}
