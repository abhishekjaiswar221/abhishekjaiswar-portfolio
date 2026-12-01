/* First-time content: the notes list. Placeholders from the design. */
import type { Note } from "../../src/lib/data/types";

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
