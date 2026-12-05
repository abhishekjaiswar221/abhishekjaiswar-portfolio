/* Dates as the site prints them. Fixed month names, not Intl: en-GB writes
   "Sept" in newer ICU versions, and server and browser can disagree. */
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/* "2026-10-12" → "Oct 2026" */
export function formatMonth(iso: string): string {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y ?? ""}`;
}

/* "2026-09-14" → "14 Sep 2026" */
export function formatNoteDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

/* "2026-09-04" → "4 Sep" */
export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
}

export const monthName = (iso: string) =>
  MONTHS[Number(iso.split("-")[1]) - 1] ?? "";
