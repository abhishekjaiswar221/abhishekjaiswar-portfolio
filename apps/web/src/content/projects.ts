/* Client work shown as notebook entries. Placeholder entries from the design;
   these move to the admin-managed database later. */

export type ProjectStatus = "live" | "shipping" | "archived";

export type Project = {
  no: number;
  date: string;
  title: string;
  status: ProjectStatus;
  /* outcome line: "→ {value}{suffix} {text}"; the value counts up on reveal */
  outcome: { value: number; suffix: string; text: string };
  stack: string[];
  shot: string;
  site?: string;
  code?: string;
};

export const projects: Project[] = [
  {
    no: 14,
    date: "Oct 2026",
    title: "OpsDesk, an ERP for a travel company",
    status: "live",
    outcome: { value: 40, suffix: "%", text: "less manual ops work" },
    stack: ["next.js", "node", "postgres", "resend"],
    shot: "/img/shot-project-one.webp",
    site: "https://opsdesk.example.com",
  },
  {
    no: 11,
    date: "Mar 2025",
    title: "Taskify Cloud, tasks that follow you",
    status: "shipping",
    outcome: { value: 1200, suffix: "+", text: "weekly users" },
    stack: ["react", "firebase", "service worker"],
    shot: "/img/shot-project-two.webp",
    site: "https://taskify-cloud.example.com",
    code: "https://github.com/your-handle/taskify-cloud",
  },
  {
    no: 7,
    date: "Aug 2024",
    title: "The Shopping Booth, a store without the fees",
    status: "archived",
    outcome: { value: 68, suffix: "%", text: "faster page loads" },
    stack: ["react", "redux", "stripe"],
    shot: "/img/shot-project-three.webp",
    code: "https://github.com/your-handle/the-shopping-booth",
  },
  {
    no: 5,
    date: "Jun 2023",
    /* a non-breaking hyphen keeps "walk-ins" on one line */
    title: "Clinic Queue, walk‑ins without the wait",
    status: "live",
    outcome: { value: 55, suffix: "%", text: "shorter waiting-room time" },
    stack: ["next.js", "supabase", "whatsapp api"],
    shot: "/img/shot-clinic-queue.webp",
    site: "https://clinic-queue.example.com",
  },
];
