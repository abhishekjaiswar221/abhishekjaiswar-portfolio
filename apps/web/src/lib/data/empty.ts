/* What the pages read from a database that holds nothing yet: every part is
   empty, and the page leaves out whatever is empty. */
import { AVATAR_DEFAULTS, GITHUB_DEFAULTS, SECTION_DEFAULTS } from "@repo/db";
import type { Settings } from "./types";

export const EMPTY_SETTINGS: Settings = {
  hero: { status: "", lede: "", ticket: [] },
  site: { footerLine: "", contactEmail: "", linksBio: "" },
  listening: { track: "", artist: "" },
  runWeek: { km: [0, 0, 0, 0, 0, 0, 0], pace: "" },
  timelineAxis: { from: 0, to: 1, labels: [] },
  github: GITHUB_DEFAULTS,
  sections: SECTION_DEFAULTS,
  avatar: AVATAR_DEFAULTS,
};

/* Postgres's code for a table that does not exist */
const NO_TABLE = "42P01";

function isMissingTable(error: unknown) {
  for (let e = error; e && typeof e === "object"; e = (e as Error).cause) {
    if ((e as { code?: unknown }).code === NO_TABLE) return true;
  }
  return false;
}

/* A database whose tables are not made yet reads as empty. Every other failure
   is thrown: an unreachable database must not replace a good page with a blank
   one. */
export async function orEmpty<T>(read: () => Promise<T>, empty: T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (!isMissingTable(error)) throw error;
    console.warn(
      "The database has no tables yet. Make them with: pnpm --filter @repo/db migrate",
    );
    return empty;
  }
}
