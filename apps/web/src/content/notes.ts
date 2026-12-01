/* Notes (the blog). Placeholder entries from the design; these become MDX rows
   in the admin-managed database later, so only the list fields live here. The
   home page shows the latest few, the notes index shows them all. */

export type Note = {
  slug: string;
  /* ISO date, YYYY-MM-DD */
  date: string;
  title: string;
  summary: string;
  category: string;
  minutes: number;
};

export const notes: Note[] = [
  {
    slug: "what-i-ask-founders",
    date: "2026-11-12",
    title: "What I ask founders before writing a single line of code",
    summary:
      "Five questions that decide whether the first version is worth building.",
    category: "process",
    minutes: 6,
  },
  {
    slug: "replacing-a-spreadsheet",
    date: "2026-10-28",
    title: "Replacing a spreadsheet with software, without a revolt",
    summary:
      "The team loved their sheet. Here is how we moved them off it anyway.",
    category: "building",
    minutes: 8,
  },
  {
    slug: "offline-first-is-a-feeling",
    date: "2026-10-03",
    title: "Offline-first is a feeling, not a feature",
    summary:
      'Why "it works on the train" matters more than any sync algorithm.',
    category: "engineering",
    minutes: 4,
  },
  {
    slug: "fixed-price-without-padding",
    date: "2026-09-14",
    title: "Fixed price in ₹: how I estimate without padding",
    summary: "Scope in writing, cut lists, and the one buffer I always keep.",
    category: "pricing",
    minutes: 5,
  },
  {
    slug: "postgres-before-microservices",
    date: "2026-08-22",
    title: "Postgres before microservices",
    summary: "Most early products need one good database, not six services.",
    category: "engineering",
    minutes: 7,
  },
  {
    slug: "shipping-on-weekends",
    date: "2026-07-30",
    title: "Shipping my own product on weekends",
    summary:
      "What a side product taught me about client work, and the reverse.",
    category: "building",
    minutes: 5,
  },
  {
    slug: "running-taught-me-to-estimate",
    date: "2026-07-02",
    title: "Running taught me how to estimate",
    summary: "Pace, rest days, and why a 10% rule works for projects too.",
    category: "off-screen",
    minutes: 4,
  },
];

/* newest first */
export function latestNotes(count = notes.length): Note[] {
  return [...notes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count);
}

/* Fixed names, not Intl: en-GB writes "Sept" in newer ICU versions, and
   server and browser can disagree. */
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* "2026-09-14" → "14 Sep 2026" */
export function formatNoteDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

export function findNote(slug: string): Note | undefined {
  return notes.find((n) => n.slug === slug);
}

/* the next older note, wrapping from the oldest back to the newest */
export function nextNote(slug: string): Note | undefined {
  const list = latestNotes();
  const i = list.findIndex((n) => n.slug === slug);
  const next = list[(i + 1) % list.length];
  return i === -1 || next?.slug === slug ? undefined : next;
}
