/* The shapes the pages draw. lib/data/queries.ts reads them from the database,
   and scripts/content holds the first-time content in the same shapes. */
import type { Settings as StoredSettings } from "@repo/db/schema";
import type { Route } from "next";

export type { TicketItem } from "@repo/db/schema";
/* the admin's stored copy of GitHub's repo list is not part of the site */
export type Settings = Omit<StoredSettings, "githubRepos">;

export type Social = { label: string; href: string };

export type LinkRow = {
  title: string;
  sub: string;
  /* a site route, or a full URL that opens in a new tab */
  href: Route | `https://${string}`;
};

export type Project = {
  no: number;
  /* month and year, as printed on the card: "Oct 2026" */
  date: string;
  title: string;
  status: "live" | "shipping" | "archived";
  outcome: { value: number; suffix: string; text: string };
  stack: string[];
  shot: string;
  site?: string;
  code?: string;
};

export type RepoKind = "client" | "product" | "tool";

export type Repo = {
  name: string;
  description: string;
  /* the filter it sits under, besides "all" */
  kind?: RepoKind;
  topics: string[];
  /* empty when there is none */
  language: string;
  /* GitHub's colour for it, when it came from there */
  color?: string;
  /* null for a private repo: no stars and no code link to show */
  stars: number | null;
  /* ISO date of the last push */
  updated: string;
  archived?: boolean;
  homepage?: string;
  code?: string;
};

export type Product = {
  name: string;
  years: string;
  blurb: string;
  status: "live" | "archived";
};

export type Service = { title: string; text: string };

export type Testimonial = { quote: string; name: string; role: string };

export type Job = {
  role: string;
  org: string;
  years: string;
  line: string;
  logo: { src: string; width: number; height: number };
  /* the years the bar covers on the timeline */
  span: { from: number; to: number };
};

export type Tool = {
  name: string;
  brand: string;
  brandDark: string;
  viewBox: string;
  paths: string[];
};

export type ToolGroup = { label: string; tools: Tool[] };

export type Photo = { src: string; alt: string; caption: string };

export type Show = { title: string; note: string };

export type Pin = {
  name: string;
  year: number;
  lat: number;
  lon: number;
  photo: string;
  note: string;
};

export type Note = {
  slug: string;
  /* ISO date, YYYY-MM-DD */
  date: string;
  title: string;
  summary: string;
  category: string;
  minutes: number;
};

/* body is Markdown, or null while the note is listed but not written yet */
export type NoteWithBody = Note & { body: string | null; cta: string | null };
