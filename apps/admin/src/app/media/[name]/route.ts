/* Uploaded images and music, so the admin can show and play them wherever the
   site runs. */
import { serveMedia, storageFromEnv } from "@repo/storage";
import { getAdmin } from "@/lib/auth/dal";

export async function GET(
  request: Request,
  { params }: RouteContext<"/media/[name]">,
) {
  if (!(await getAdmin())) return new Response(null, { status: 401 });
  return serveMedia(storageFromEnv(), (await params).name, {
    shared: false,
    range: request.headers.get("range"),
  });
}
