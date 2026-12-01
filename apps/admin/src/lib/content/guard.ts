/* What every content page does first: check who is asking, then the address */
import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "../auth/dal";
import { findResource } from "./resources";

export async function requireResource(params: Promise<{ resource: string }>) {
  await requireAdmin();
  const resource = findResource((await params).resource);
  if (!resource) notFound();
  return resource;
}
