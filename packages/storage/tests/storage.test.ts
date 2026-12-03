import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createStorage,
  isMediaName,
  isWebp,
  mediaName,
  serveMedia,
  storageFromEnv,
} from "../src/index";

const config = {
  accountId: "account",
  accessKeyId: "key",
  secretAccessKey: "secret",
  bucket: "bucket",
};

/* stands in for R2: remembers what it was asked and answers as told */
function r2(response: () => Response) {
  const asked: Request[] = [];
  const send = async (request: Parameters<typeof fetch>[0]) => {
    asked.push(request as Request);
    return response();
  };
  return { asked, storage: createStorage(config, send) };
}

const webp = new TextEncoder().encode("RIFF0000WEBPVP8 ");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("names", () => {
  it("makes a readable name that is served back", () => {
    const name = mediaName("My Photo (final).PNG", "0123456789-abcdef");
    expect(name).toBe("my-photo-final-0123456789.webp");
    expect(isMediaName(name)).toBe(true);
    expect(isMediaName(mediaName("फ़ोटो.jpg"))).toBe(true);
    expect(isMediaName(mediaName(`${"long ".repeat(60)}.jpg`))).toBe(true);
  });

  it("refuses anything that could reach elsewhere", () => {
    for (const name of ["../secret.webp", "a/b.webp", "a.png", ".webp", ""]) {
      expect(isMediaName(name)).toBe(false);
    }
  });

  it("knows a WebP by its first bytes", () => {
    expect(isWebp(webp)).toBe(true);
    expect(isWebp(new TextEncoder().encode("\x89PNG\r\n and more bytes"))).toBe(
      false,
    );
    expect(isWebp(new Uint8Array())).toBe(false);
  });
});

describe("storage", () => {
  it("signs an upload into the uploads folder", async () => {
    const { asked, storage } = r2(() => new Response(null));
    await storage.put("a.webp", webp);
    expect(asked[0]!.method).toBe("PUT");
    expect(asked[0]!.url).toBe(
      "https://account.r2.cloudflarestorage.com/bucket/uploads/a.webp",
    );
    expect(asked[0]!.headers.get("authorization")).toContain(
      "AWS4-HMAC-SHA256",
    );
  });

  it("takes the account's S3 address in place of its ID", async () => {
    const asked: string[] = [];
    const storage = createStorage(
      { ...config, accountId: "https://account.r2.cloudflarestorage.com/" },
      async (request) => {
        asked.push((request as Request).url);
        return new Response(null);
      },
    );
    await storage.put("a.webp", webp);
    expect(asked).toEqual([
      "https://account.r2.cloudflarestorage.com/bucket/uploads/a.webp",
    ]);
  });

  it("reports an upload R2 refused", async () => {
    const { storage } = r2(() => new Response(null, { status: 403 }));
    await expect(storage.put("a.webp", webp)).rejects.toThrow("403");
  });

  it("is off until every setting is there", () => {
    expect(storageFromEnv({ R2_ACCOUNT_ID: "a" })).toBeNull();
    expect(
      storageFromEnv({
        R2_ACCOUNT_ID: "a",
        R2_ACCESS_KEY_ID: "b",
        R2_SECRET_ACCESS_KEY: "c",
        R2_BUCKET: "d",
      }),
    ).not.toBeNull();
  });
});

describe("serveMedia", () => {
  it("passes an image on as WebP that may be cached for good", async () => {
    const { storage } = r2(() => new Response(webp));
    const response = await serveMedia(storage, "a.webp");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toContain("public");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(webp);
    const own = await serveMedia(storage, "a.webp", { shared: false });
    expect(own.headers.get("cache-control")).toContain("private");
  });

  it("answers 404 for a bad name, without asking R2", async () => {
    const { asked, storage } = r2(() => new Response(webp));
    expect((await serveMedia(storage, "../x.webp")).status).toBe(404);
    expect(asked).toHaveLength(0);
  });

  it("tells a missing image from a failing bucket", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const gone = r2(() => new Response(null, { status: 404 }));
    expect((await serveMedia(gone.storage, "a.webp")).status).toBe(404);
    const refused = r2(() => new Response(null, { status: 403 }));
    expect((await serveMedia(refused.storage, "a.webp")).status).toBe(502);
    expect((await serveMedia(null, "a.webp")).status).toBe(404);
  });
});
