/* The one place that decides who is signed in. Every page, server action and
   query that touches content starts with requireAdmin(): a layout check does
   not stop the page under it from running. */
import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "../db";
import { env } from "../env";
import { holdsAdminAccount } from "./create-auth";
import { getAuth } from "./server";

export const getAdmin = cache(async () => {
  /* read the request first, so Next never tries to prerender the caller */
  const requestHeaders = await headers();
  const current = await getAuth().api.getSession({ headers: requestHeaders });
  if (!current) return null;
  const allowed = await holdsAdminAccount(
    getDb(),
    current.user.id,
    env("ADMIN_GITHUB_ID"),
  );
  if (!allowed) return null;
  const { name, email, image } = current.user;
  return { name, email, image: image ?? null };
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/sign-in");
  return admin;
}
