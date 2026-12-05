/* What every page tells search engines about the site and itself */
import { siteUrl } from "./site-url";

export const SITE_NAME = "Abhishek Jaiswar";
export const SITE_DESCRIPTION =
  "Developer from India. I build products for founders, ship my own things, and write down what I learn. Fixed price in ₹.";

/* A page's one true address. It is left out until the site has an address of
   its own: one pointing at localhost would be worse than none. */
export const canonical = (path: string) =>
  siteUrl() ? { canonical: path } : undefined;
