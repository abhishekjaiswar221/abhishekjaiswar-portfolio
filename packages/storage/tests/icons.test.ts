import { describe, expect, it } from "vitest";
import { siteIcons } from "../src/icons";

const icon = "/media/avatar-abc123.png";
const tabIcon = "/media/avatar-abc123-round.png";

describe("the icons", () => {
  it("are round in the tab and square on a home screen", () => {
    const icons = siteIcons({ show: "photo", icon, tabIcon });
    expect(icons.icon[0]!.url).toBe(tabIcon);
    expect(icons.apple[0]!.url).toBe(icon);
  });

  it("stay square for a picture uploaded before the round one", () => {
    expect(siteIcons({ show: "photo", icon }).icon[0]!.url).toBe(icon);
  });

  it.each([
    ["initials are chosen", { show: "initials" as const, icon, tabIcon }],
    ["there is no picture", { show: "photo" as const }],
  ])("are the usual ones when %s", (_, avatar) => {
    const icons = JSON.stringify(siteIcons(avatar));
    expect(icons).toContain("/icon.svg");
    expect(icons).not.toContain("/media/");
  });
});
