import { listeningSchema } from "@repo/validators";
import { describe, expect, it, vi } from "vitest";
import { storeAudio } from "@/lib/content/audio";

const mp3 = new File(["ID3 and then the rest of it"], "Aruarian Dance.mp3");

describe("storeAudio", () => {
  it("saves an MP3 and gives an address the setting accepts", async () => {
    const put = vi.fn(async () => {});
    const result = await storeAudio({ put }, mp3);
    expect(result).toEqual({
      path: expect.stringMatching(/^\/media\/aruarian-dance-\w{10}\.mp3$/),
    });
    const { path: audio } = result as { path: string };
    const saved = listeningSchema.parse({ track: "a", artist: "b", audio });
    expect(saved.audio).toBe(audio);
  });

  it("stores nothing that is not a small enough MP3", async () => {
    const put = vi.fn(async () => {});
    const big = new File([new Uint8Array(15 * 1024 * 1024 + 1)], "big.mp3");
    for (const file of [null, new File(["<svg/> not a song"], "a.mp3"), big]) {
      expect(await storeAudio({ put }, file)).toHaveProperty("problem");
    }
    expect(put).not.toHaveBeenCalled();
  });

  it("leaves the address out when there is no music", () => {
    const saved = listeningSchema.parse({ track: "a", artist: "b", audio: "" });
    expect(saved).toEqual({ track: "a", artist: "b" });
    const wrong = { track: "a", artist: "b", audio: "/media/song.wav" };
    expect(listeningSchema.safeParse(wrong).success).toBe(false);
  });
});
