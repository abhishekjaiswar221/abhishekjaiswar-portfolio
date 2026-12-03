import { describe, expect, it } from "vitest";
import { playable, withTrack } from "./track";

const listening = { track: "Sawaal", artist: "Abhijeet Shrivastava" };
const ticket = [
  { label: "Now Playing", value: "an older song" },
  { label: "watching", value: "Frieren" },
];

describe("the ticket", () => {
  it("shows the track from the setting on its now playing line only", () => {
    expect(withTrack(ticket, listening).map((item) => item.value)).toEqual([
      "Sawaal",
      "Frieren",
    ]);
  });

  it("has something to play only once there is music", () => {
    expect(playable(listening)).toBeUndefined();
    expect(playable({ ...listening, audio: "/media/a.mp3" })?.src).toBe(
      "/media/a.mp3",
    );
  });
});
