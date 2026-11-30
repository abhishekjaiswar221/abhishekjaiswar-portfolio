/* Work history. Placeholder roles from the design; moves to the admin-managed
   database later. */

export type Job = {
  role: string;
  org: string;
  years: string;
  line: string;
  logo: { src: string; width: number; height: number };
  /* bar on the timeline, in years; `to` is exclusive, so a 2022-only job is 2022 → 2023 */
  span: { from: number; to: number };
};

/* the timeline axis runs from `from` to `to`; labels are spread evenly under it */
export const timelineAxis = {
  from: 2019,
  to: 2026,
  labels: ["2019", "2021", "2023", "2025", "now"],
};

export const jobs: Job[] = [
  {
    role: "Full-stack engineer",
    org: "Placeholder Tech",
    years: "2024 → now",
    line: "Shipped the client portal used by 30+ businesses; halved page load times.",
    logo: { src: "/img/northwind.svg", width: 66, height: 16 },
    span: { from: 2024, to: 2026 },
  },
  {
    role: "Freelance engineer",
    org: "8 clients",
    years: "2022 → now",
    line: "MVPs, dashboards and storefronts. Every one launched.",
    logo: { src: "/img/orbit.svg", width: 48, height: 16 },
    span: { from: 2022, to: 2026 },
  },
  {
    role: "Frontend intern",
    org: "Placeholder Studio",
    years: "2022",
    line: "Rebuilt the marketing site's component library in React.",
    logo: { src: "/img/kestrel.svg", width: 59, height: 16 },
    span: { from: 2022, to: 2023 },
  },
  {
    role: "Student builder",
    org: "B.Tech, Placeholder University",
    years: "2020 → 2022",
    line: "First paid project in year two; never stopped since.",
    logo: { src: "/img/lumen.svg", width: 56, height: 16 },
    span: { from: 2020, to: 2022 },
  },
];
