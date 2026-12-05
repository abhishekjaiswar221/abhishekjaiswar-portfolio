/* Seed content: one repo for each filter. Placeholders. */
import type { Repo, RepoKind } from "../../src/lib/data/types";

const GH = "https://github.com/your-handle"; // placeholder handle

/* entries kept in the admin always sit under a filter */
export const repos: (Repo & { kind: RepoKind })[] = [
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
];
