/* Uploaded images, so the admin can show them wherever the site runs. */
import { serveMedia, storageFromEnv } from "@repo/storage";
import { getAdmin } from "@/lib/auth/dal";

export async function GET(
  _: Request,
  { params }: RouteContext<"/media/[name]">,
) {
  if (!(await getAdmin())) return new Response(null, { status: 401 });
  return serveMedia(storageFromEnv(), (await params).name, { shared: false });
}
