/* Work history. Placeholder roles from the design; moves to the admin-managed
   database later. */

export type Job = {
  role: string;
  org: string;
  years: string;
  line: string;
  /* width and height are the size shown (24px tall); next/image serves 1x and 2x from them */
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
    logo: { src: "/img/northwind.webp", width: 99, height: 24 },
    span: { from: 2024, to: 2026 },
  },
  {
    role: "Freelance engineer",
    org: "8 clients",
    years: "2022 → now",
    line: "MVPs, dashboards and storefronts. Every one launched.",
    logo: { src: "/img/orbit.webp", width: 72, height: 24 },
    span: { from: 2022, to: 2026 },
  },
  {
    role: "Frontend intern",
    org: "Placeholder Studio",
    years: "2022",
    line: "Rebuilt the marketing site's component library in React.",
    logo: { src: "/img/kestrel.webp", width: 89, height: 24 },
    span: { from: 2022, to: 2023 },
  },
  {
    role: "Student builder",
    org: "B.Tech, Placeholder University",
    years: "2020 → 2022",
    line: "First paid project in year two; never stopped since.",
    logo: { src: "/img/lumen.webp", width: 78, height: 24 },
    span: { from: 2020, to: 2022 },
  },
];
