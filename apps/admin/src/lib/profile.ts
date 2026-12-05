/* The profile picture, as the admin shows it. It is not behind requireAdmin():
   the sign-in page needs its tab icon too, and the public site shows all of it. */
import "server-only";
import { AVATAR_DEFAULTS, type AvatarSettings } from "@repo/db";
import { cache } from "react";
import { getSetting } from "./content/store";
import { getDb } from "./db";

export const getAvatar = cache(async (): Promise<AvatarSettings> => {
  try {
    const stored = (await getSetting(getDb(), "avatar"))?.value;
    return { ...AVATAR_DEFAULTS, ...(stored as AvatarSettings | undefined) };
  } catch (error) {
    /* a picture is not worth losing the page over */
    console.error("The profile picture could not be read:", error);
    return AVATAR_DEFAULTS;
  }
});
