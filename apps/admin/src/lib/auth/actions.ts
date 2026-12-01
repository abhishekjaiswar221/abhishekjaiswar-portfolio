"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./server";

export async function signInWithGitHub() {
  const requestHeaders = await headers();
  const { url } = await getAuth().api.signInSocial({
    body: {
      provider: "github",
      callbackURL: "/",
      errorCallbackURL: "/sign-in",
    },
    headers: requestHeaders,
  });
  if (!url) throw new Error("GitHub sign-in returned no address to go to.");
  redirect(url);
}

export async function signOut() {
  const requestHeaders = await headers();
  await getAuth().api.signOut({ headers: requestHeaders });
  redirect("/sign-in");
}
