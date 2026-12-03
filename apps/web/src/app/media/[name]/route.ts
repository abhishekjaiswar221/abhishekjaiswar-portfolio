/* Images uploaded in the admin, served from the site's own address. */
import { serveMedia, storageFromEnv } from "@repo/storage";

export async function GET(
  _: Request,
  { params }: RouteContext<"/media/[name]">,
) {
  return serveMedia(storageFromEnv(), (await params).name);
}
