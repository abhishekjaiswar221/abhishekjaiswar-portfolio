/* Uploaded images and music, so the admin can show and play them wherever the
   site runs. Only the profile icons are given out without signing in, for the
   sign-in page's tab. */
import { isIconName, serveMedia, storageFromEnv } from "@repo/storage";
import { getAdmin } from "@/lib/auth/dal";

export async function GET(
  request: Request,
  { params }: RouteContext<"/media/[name]">,
) {
  const { name } = await params;
  if (!isIconName(name) && !(await getAdmin())) {
    return new Response(null, { status: 401 });
  }
  return serveMedia(storageFromEnv(), name, {
    shared: false,
    range: request.headers.get("range"),
  });
}
