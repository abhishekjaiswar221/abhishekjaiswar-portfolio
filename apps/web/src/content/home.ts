/* Home page copy. Static for now; moves to the admin-managed database later.
   Entries marked placeholder in the design (status, lede, ticket) are the ones
   meant to change often. */

export const heroStatus = "open for projects · nov 2026";

export const heroLede =
  "Developer from India. I build for founders, ship my own things, and write down what I learn. Weekly demos, fixed price in ₹.";

export type TicketItem = { label: string; value: string; after?: string };

export const heroTicket: TicketItem[] = [
  { label: "now playing", value: "Aruarian Dance" },
  { label: "watching", value: "Frieren" },
  { label: "this week", value: "21 km", after: "run" },
];
