/* Where the site is served from, for the links other services read: share
   previews, the sitemap and robots.txt. It is a setting because the address is
   not fixed until the site is deployed. */
export function siteUrl(): URL | undefined {
  const set = process.env.SITE_URL?.trim();
  return set ? new URL(set) : undefined;
}
