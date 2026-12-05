/* The admin calls this after changing content, so the pages are built again from
   the database on their next visit. It needs the secret both apps share. */
import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";

/* digests have one length, so comparing them gives nothing away about the
   secret's */
const digest = (value: string) => createHash("sha256").update(value).digest();

export function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return new Response(null, { status: 401 });
  }
  revalidatePath("/", "layout");
  /* routes of their own, outside the layout */
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  return Response.json({ revalidated: true });
}
