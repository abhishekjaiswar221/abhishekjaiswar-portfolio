/* The tab and home-screen icons: made from the profile picture while it shows,
   otherwise the "aj" files in public/. */
import type { Metadata } from "next";
import type { Settings } from "@/lib/data/types";

export function siteIcons({
  show,
  icon,
}: Settings["avatar"]): NonNullable<Metadata["icons"]> {
  if (show === "photo" && icon) {
    return {
      icon: [{ url: icon, type: "image/png", sizes: "192x192" }],
      apple: [{ url: icon, type: "image/png", sizes: "192x192" }],
    };
  }
  return {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  };
}
