/* Tells the public site that the content changed. Server only: it sends the
   secret the two apps share. */

/* False when the site should have been told and was not. The change is already
   saved by then, so this never throws. With neither variable set there is no
   site to tell, which is normal when working on the admin alone. */
export async function refreshSite(): Promise<boolean> {
  const url = process.env.SITE_URL?.trim();
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!url && !secret) return true;
  try {
    if (!url || !secret) {
      throw new Error("SITE_URL and REVALIDATE_SECRET must both be set.");
    }
    const response = await fetch(new URL("/api/revalidate", url), {
      method: "POST",
      headers: { authorization: `Bearer ${secret}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`The site answered ${response.status}.`);
    return true;
  } catch (error) {
    console.error("The public site was not updated:", error);
    return false;
  }
}
