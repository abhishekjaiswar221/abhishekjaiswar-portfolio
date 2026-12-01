/* First-time content: the links page. The design also lists a Spotify playlist
   and a résumé pdf, left out until they exist. */
import type { LinkRow } from "../../src/lib/data/types";
import { socials } from "./site";

const github = socials.find((s) => s.label === "GitHub");

export const linkRows: LinkRow[] = [
  { title: "portfolio", sub: "the whole notebook", href: "/" },
  {
    title: "work with me",
    sub: "start a project or book a call",
    href: "/#contact",
  },
  { title: "notes", sub: "what I learn building", href: "/notes" },
  {
    title: "Quick Quote",
    sub: "my product: fixed-price estimates in ₹",
    href: "/projects#product",
  },
  ...(github
    ? [
        {
          title: "GitHub",
          sub: "code, side projects, experiments",
          href: github.href as `https://${string}`,
        },
      ]
    : []),
];

export const linksBio =
  "developer · builds products for founders · writes it down";
