import { describe, expect, it } from "vitest";
import { siteIcons } from "./icons";

const icon = "/media/portrait-abc123.png";

describe("the site's icons", () => {
  it("come from the profile picture while it shows", () => {
    expect(JSON.stringify(siteIcons({ show: "photo", icon }))).toContain(icon);
  });

  it.each([
    ["initials are chosen", { show: "initials" as const, icon }],
    ["there is no picture", { show: "photo" as const }],
  ])("are the usual ones when %s", (_, avatar) => {
    const icons = JSON.stringify(siteIcons(avatar));
    expect(icons).toContain("/icon.svg");
    expect(icons).not.toContain(icon);
  });
});
