/* What I build and how a project runs. Placeholder copy from the design; moves
   to the admin-managed database later. */

export type Item = { title: string; text: string };

export const services: Item[] = [
  {
    title: "MVPs for founders",
    text: "A first version real users can sign up to.",
  },
  {
    title: "Internal tools",
    text: "Dashboards that replace the spreadsheets your team is drowning in.",
  },
  {
    title: "APIs and backends",
    text: "Documented, tested, boring in the best way.",
  },
  {
    title: "AI features",
    text: "Search, assistants and automations that earn their cost.",
  },
];

export const steps: Item[] = [
  { title: "Call", text: "30 minutes on what you're building and why." },
  { title: "Scope", text: "A written plan, a fixed price in ₹, a date." },
  { title: "Build", text: "A working demo every Friday." },
  { title: "Ship", text: "Live, monitored, handed over with notes." },
];
