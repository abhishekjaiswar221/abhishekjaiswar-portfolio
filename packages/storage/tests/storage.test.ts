import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createStorage,
  isMp3,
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

describe("music", () => {
  it("knows an MP3 by its first bytes", () => {
    const tagged = new TextEncoder().encode("ID3 and then the rest of it");
    const bare = new Uint8Array(16);
    bare.set([0xff, 0xfb, 0x90, 0x64]);
    expect(isMp3(tagged)).toBe(true);
    expect(isMp3(bare)).toBe(true);
    expect(isMp3(webp)).toBe(false);
    expect(isMp3(new Uint8Array(16))).toBe(false);
  });

  it("names and stores a track as one", async () => {
    const name = mediaName("My Song.MP3", "0123456789-abcdef", "mp3");
    expect(name).toBe("my-song-0123456789.mp3");
    expect(isMediaName(name)).toBe(true);
    const { asked, storage } = r2(() => new Response(null));
    await storage.put(name, new Uint8Array(16));
    expect(asked[0]!.headers.get("content-type")).toBe("audio/mpeg");
  });

  it("passes on the stretch a player asks for", async () => {
    const { asked, storage } = r2(
      () =>
        new Response("ab", {
          status: 206,
          headers: { "content-range": "bytes 0-1/9", "content-length": "2" },
        }),
    );
    const response = await serveMedia(storage, "a.mp3", { range: "bytes=0-1" });
    expect(asked[0]!.headers.get("range")).toBe("bytes=0-1");
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-1/9");
    expect(response.headers.get("content-type")).toBe("audio/mpeg");
  });

  it("ignores a range it does not understand", async () => {
    for (const range of ["bytes=-", "bytes=0-1,4-5", "lines=1-2"]) {
      const { asked, storage } = r2(() => new Response("whole"));
      await serveMedia(storage, "a.mp3", { range });
      expect(asked[0]!.headers.get("range")).toBeNull();
    }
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

describe("clearing out", () => {
  const entry = (key: string, size = 10) =>
    `<Contents><Key>${key}</Key><LastModified>2026-11-01T10:00:00.000Z</LastModified><Size>${size}</Size></Contents>`;
  const listing = (entries: string, next?: string) =>
    new Response(
      `<?xml version="1.0"?><ListBucketResult><IsTruncated>${Boolean(next)}</IsTruncated>${next ? `<NextContinuationToken>${next}</NextContinuationToken>` : ""}${entries}</ListBucketResult>`,
    );

  it("lists every upload, page by page, and nothing else", async () => {
    const pages = [
      listing(entry("uploads/one.webp", 120), "abc="),
      listing(
        entry("uploads/two.mp3") +
          entry("uploads/notes.txt") +
          entry("uploads/deeper/three.webp"),
      ),
    ];
    const { asked, storage } = r2(() => pages.shift()!);
    const files = await storage.list();
    expect(files.map((file) => file.name)).toEqual(["one.webp", "two.mp3"]);
    expect(files[0]).toEqual({
      name: "one.webp",
      size: 120,
      uploaded: new Date("2026-11-01T10:00:00.000Z"),
    });
    const [first, second] = asked.map((request) => new URL(request.url));
    expect(first?.pathname).toBe("/bucket");
    expect(first?.searchParams.get("prefix")).toBe("uploads/");
    expect(second?.searchParams.get("continuation-token")).toBe("abc=");
  });

  it("fails rather than guess at a list it cannot read", async () => {
    for (const response of [
      new Response("no", { status: 403 }),
      new Response("<html></html>"),
      new Response(
        "<ListBucketResult><IsTruncated>true</IsTruncated></ListBucketResult>",
      ),
    ]) {
      await expect(r2(() => response).storage.list()).rejects.toThrow();
    }
  });

  it("deletes one upload", async () => {
    const { asked, storage } = r2(() => new Response(null, { status: 204 }));
    await storage.remove("one.webp");
    expect(asked[0]?.method).toBe("DELETE");
    expect(asked[0]?.url).toBe(
      "https://account.r2.cloudflarestorage.com/bucket/uploads/one.webp",
    );
  });

  it("deletes nothing outside the uploads, and says when R2 refuses", async () => {
    const outside = r2(() => new Response(null, { status: 204 }));
    await expect(outside.storage.remove("../one.webp")).rejects.toThrow();
    expect(outside.asked).toHaveLength(0);
    const refused = r2(() => new Response("no", { status: 403 }));
    await expect(refused.storage.remove("one.webp")).rejects.toThrow("403");
  });
});
