import { photoSchema } from "@repo/validators";
import { afterEach, describe, expect, it, vi } from "vitest";
import { storeImage } from "@/lib/content/images";
import { fitWithin } from "@/lib/prepare-image";

const webp = new File(["RIFF0000WEBPVP8 "], "Goa Beach.webp");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("storeImage", () => {
  it("saves a WebP and gives an address the forms accept", async () => {
    const put = vi.fn(async () => {});
    const result = await storeImage({ put }, webp);
    expect(put).toHaveBeenCalledOnce();
    expect(result).toEqual({
      path: expect.stringMatching(/^\/media\/goa-beach-\w{10}\.webp$/),
    });
    const { path } = result as { path: string };
    expect(photoSchema.shape.src.safeParse(path).success).toBe(true);
  });

  it("stores nothing that is not a small enough WebP", async () => {
    const put = vi.fn(async () => {});
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.webp");
    for (const file of [null, "text", new File(["<svg/>"], "a.webp"), big]) {
      expect(await storeImage({ put }, file)).toHaveProperty("problem");
    }
    expect(put).not.toHaveBeenCalled();
  });

  it("says so when storage is missing or fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await storeImage(null, webp)).toHaveProperty("problem");
    const put = async () => {
      throw new Error("refused");
    };
    expect(await storeImage({ put }, webp)).toHaveProperty("problem");
  });
});

describe("fitWithin", () => {
  it("shrinks a large picture and leaves a small one", () => {
    expect(fitWithin(4800, 3200)).toEqual({ width: 2400, height: 1600 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(5000, 1)).toEqual({ width: 2400, height: 1 });
  });
});
