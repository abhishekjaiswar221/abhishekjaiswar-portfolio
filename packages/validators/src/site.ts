/* One schema for each kind of site-wide content */
import { z } from "zod";
import { httpsUrl, siteHref, text } from "./fields";

export const socialSchema = z.object({
  label: text(40),
  href: httpsUrl(),
});

/* a row on the links page */
export const linkSchema = z.object({
  title: text(60),
  sub: text(120),
  href: siteHref(),
});
