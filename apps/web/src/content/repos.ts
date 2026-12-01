/* Every project, shaped like what the GitHub REST API returns for a repo
   (/users/{user}/repos), plus the kind used by the filter. Placeholder repos
   from the design; the live list comes from GitHub with the backend. */

export type RepoKind = "client" | "product" | "tool";

export type Repo = {
  name: string;
  description: string;
  kind: RepoKind;
  topics: string[];
  language: string;
  /* null for a private repo: no stars and no code link to show */
  stars: number | null;
  /* ISO date of the last push */
  updated: string;
  archived?: boolean;
  homepage?: string;
  code?: string;
};

export const REPO_FILTERS: { kind: RepoKind | "all"; label: string }[] = [
  { kind: "all", label: "all" },
  { kind: "client", label: "client work" },
  { kind: "product", label: "products" },
  { kind: "tool", label: "tools" },
];

/* GitHub's linguist colours for the languages in use */
export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Java: "#B07219",
};

const GH = "https://github.com/your-handle"; // placeholder handle

export const repos: Repo[] = [
  {
    name: "opsdesk",
    description:
      "One operations dashboard for bookings, invoices and supplier payments.",
    kind: "client",
    topics: ["next.js", "postgres", "erp"],
    language: "TypeScript",
    stars: null,
    updated: "2026-10-12",
    homepage: "https://opsdesk.example.com",
  },
  {
    name: "placeholder-kit",
    description: "A UI kit for invoices and dashboards in Indian SaaS.",
    kind: "product",
    topics: ["react", "design-system", "tailwind"],
    language: "TypeScript",
    stars: 214,
    updated: "2026-09-20",
    homepage: "https://placeholder-kit.example.com",
    code: `${GH}/placeholder-kit`,
  },
  {
    name: "use-upi",
    description: "A React hook for UPI deep links and QR codes.",
    kind: "tool",
    topics: ["react", "upi", "npm"],
    language: "TypeScript",
    stars: 87,
    updated: "2026-08-14",
    code: `${GH}/use-upi`,
  },
  {
    name: "quick-quote",
    description: "Fixed-price estimates in ₹ for freelancers.",
    kind: "product",
    topics: ["next.js", "pricing"],
    language: "TypeScript",
    stars: 56,
    updated: "2026-07-09",
    homepage: "https://quick-quote.example.com",
    code: `${GH}/quick-quote`,
  },
  {
    name: "founder-mvp-starter",
    description: "Next.js, auth, payments in ₹ and a dashboard, wired up.",
    kind: "tool",
    topics: ["next.js", "template", "razorpay"],
    language: "TypeScript",
    stars: 132,
    updated: "2026-05-02",
    code: `${GH}/founder-mvp-starter`,
  },
  {
    name: "taskify-cloud",
    description:
      "An offline-first task app that syncs across phone, laptop and office machine.",
    kind: "client",
    topics: ["react", "firebase", "pwa"],
    language: "JavaScript",
    stars: 18,
    updated: "2025-03-18",
    homepage: "https://taskify-cloud.example.com",
    code: `${GH}/taskify-cloud`,
  },
  {
    name: "split-kar",
    description: "Shared expenses for flatmates, settled over UPI.",
    kind: "product",
    topics: ["react-native", "upi"],
    language: "TypeScript",
    stars: 41,
    updated: "2025-01-22",
    homepage: "https://split-kar.example.com",
    code: `${GH}/split-kar`,
  },
  {
    name: "the-shopping-booth",
    description:
      "A custom storefront the owner runs herself: catalogue, cart and checkout.",
    kind: "client",
    topics: ["react", "redux", "stripe"],
    language: "JavaScript",
    stars: 9,
    updated: "2024-08-05",
    archived: true,
    code: `${GH}/the-shopping-booth`,
  },
  {
    name: "clinic-queue",
    description:
      "A WhatsApp queue that pings patients ten minutes before their turn.",
    kind: "client",
    topics: ["next.js", "supabase", "whatsapp"],
    language: "TypeScript",
    stars: null,
    updated: "2023-06-11",
    homepage: "https://clinic-queue.example.com",
  },
  {
    name: "fee-ledger",
    description:
      "A fee ledger with UPI reminders and monthly reports for a coaching centre.",
    kind: "client",
    topics: ["spring", "mysql"],
    language: "Java",
    stars: null,
    updated: "2022-02-17",
    archived: true,
  },
  {
    name: "annapurnas",
    description: "Restaurant ordering. My first real build.",
    kind: "product",
    topics: ["node", "express"],
    language: "JavaScript",
    stars: 6,
    updated: "2022-01-08",
    archived: true,
    code: `${GH}/annapurnas`,
  },
];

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

/* "2026-10-12" → "Oct 2026", fixed so server and client agree */
export function formatMonth(iso: string) {
  const [y, m] = iso.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${y ?? ""}`;
}

export function isRepoKind(s: string): s is RepoKind {
  return s === "client" || s === "product" || s === "tool";
}
