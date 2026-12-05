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
];
