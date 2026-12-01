/* First-time content: the hero. Placeholder lines from the design. */
import type { TicketItem } from "../../src/lib/data/types";

export const heroStatus = "open for projects · nov 2026";

export const heroLede =
  "Developer from India. I build for founders, ship my own things, and write down what I learn. Weekly demos, fixed price in ₹.";

export const heroTicket: TicketItem[] = [
  { label: "now playing", value: "Aruarian Dance" },
  { label: "watching", value: "Frieren" },
  { label: "this week", value: "21 km", after: "run", homeOnly: true },
];
