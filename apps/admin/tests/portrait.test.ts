/* Storing the profile picture and its icon, with the bucket faked */
import { isMediaName, MEDIA_PATH } from "@repo/storage/media";
import { describe, expect, test, vi } from "vitest";
import { storePortrait } from "../src/lib/content/portrait";
import { middleSquare } from "../src/lib/prepare-image";

const file = (text: string, name: string) => new File([text], name);
const webp = () => file("RIFF\0\0\0\0WEBPVP8 and the rest", "me.webp");
const png = () => file("\x89PNG\r\n\x1a\n and the rest", "me.png");

/* \x89 must be one byte, which text in a File would not keep */
const icon = () =>
  new File(
    [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0, 0])],
    "me.png",
  );

describe("storing the profile picture", () => {
  test("keeps the three under one name", async () => {
    const put = vi.fn(async (name: string) => void name);

    const result = await storePortrait({ put }, webp(), icon(), icon());

    const names = put.mock.calls.map(([name]) => name);
    expect(names).toHaveLength(3);
    expect(names.every(isMediaName)).toBe(true);
    expect(names[0]).toBe(names[2]!.replace(/\.webp$/, ".png"));
    expect(names[1]).toBe(names[2]!.replace(/\.webp$/, "-round.png"));
    expect(result).toEqual({ path: `${MEDIA_PATH}${names[2]}` });
  });

  test.each([
    ["the icon is missing", webp(), null],
    ["the icon is not a PNG", webp(), webp()],
    ["the icon is only named like one", webp(), png()],
    ["the picture is not a WebP", icon(), icon()],
  ])("stores nothing when %s", async (_, picture, small) => {
    const put = vi.fn(async () => {});

    const result = await storePortrait({ put }, picture, small, icon());

    expect(result).toHaveProperty("problem");
    expect(put).not.toHaveBeenCalled();
  });
});

test("takes the square from the middle", () => {
  expect(middleSquare(1200, 800)).toEqual({ x: 200, y: 0, side: 800 });
  expect(middleSquare(600, 900)).toEqual({ x: 0, y: 150, side: 600 });
});
