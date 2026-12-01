/* The links page ("link in bio"). Static for now; moves to the admin-managed
   database later. */
import type { Route } from "next";
import { contactEmail, socials, type Social } from "./site";

export type LinkRow = {
  title: string;
  sub: string;
  /* a site route, or a full URL that opens in a new tab */
  href: Route | `https://${string}`;
};

const github = socials.find((s) => s.label === "GitHub");

/* The design also lists a Spotify focus playlist and a résumé pdf. They are
   left out until the real playlist URL and pdf exist, rather than linking
   to nothing. */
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

/* GitHub already has a row above; the rest sit in the small row below */
export const linkSocials: Social[] = [
  ...socials.filter((s) => s.label !== "GitHub"),
  { label: "Email", href: `mailto:${contactEmail}` },
];

export const linksBio =
  "developer · builds products for founders · writes it down";
