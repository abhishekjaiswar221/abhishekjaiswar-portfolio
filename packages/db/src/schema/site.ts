/* Site-wide content: social links, the links page, one-off settings and the
   messages sent through the contact form. */
import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { active, id, position, timestamps } from "./columns";

export const socials = pgTable("socials", {
  id,
  label: text("label").notNull().unique(),
  href: text("href").notNull(),
  position,
  active,
  ...timestamps,
});

/* the rows on the links page */
export const links = pgTable("links", {
  id,
  title: text("title").notNull(),
  sub: text("sub").notNull(),
  /* a site route ("/notes") or a full URL */
  href: text("href").notNull(),
  position,
  active,
  ...timestamps,
});

export type TicketItem = {
  label: string;
  value: string;
  after?: string;
  /* shown on the home page and left off the links page */
  homeOnly?: boolean;
};

/* What the site reads from GitHub: whether the activity section shows, whose
   account it is, which blocks, whether the projects page lists its repos, and
   the repos left out of all of them. The token that reads GitHub is an
   environment variable, never stored here. */
export type GithubSettings = {
  show: boolean;
  username: string;
  stats: boolean;
  languages: boolean;
  graph: boolean;
  commits: boolean;
  commitCount: number;
  repoList: boolean;
  hidden: string[];
};

/* used until the setting is first saved */
export const GITHUB_DEFAULTS: GithubSettings = {
  show: true,
  username: "abhishekjaiswar221",
  stats: true,
  languages: true,
  graph: true,
  commits: true,
  commitCount: 5,
  repoList: true,
  hidden: [],
};

/* The parts of the home page that can be hidden with their content kept:
   the whole off-screen section, two cards in it, and the globe. */
export type SectionSettings = {
  offscreen: boolean;
  running: boolean;
  listening: boolean;
  globe: boolean;
};

/* all shown until the setting is first saved */
export const SECTION_DEFAULTS: SectionSettings = {
  offscreen: true,
  running: true,
  listening: true,
  globe: true,
};

/* The circle at the top of the links page: the uploaded picture, or the initials
   of the first and last name. The picture is kept while the initials show. */
/* `icon` and `tabIcon` are the PNGs made when a picture is uploaded, square and
   round; while the picture shows, they are also both apps' icons */
export type AvatarSettings = {
  photo?: string;
  icon?: string;
  tabIcon?: string;
  show: "photo" | "initials";
};

/* initials stand in until there is a picture */
export const AVATAR_DEFAULTS: AvatarSettings = { show: "photo" };

/* Values that exist once. `listening` and `runWeek` are edited by hand for now;
   Spotify and Strava can fill the same shapes later. */
export type GithubRepo = {
  name: string;
  description: string;
  language: string;
  /* YYYY-MM-DD */
  updated: string;
  archived: boolean;
  url: string;
};

/* the admin's copy of GitHub's repo list, so GitHub is not asked on every visit */
export type GithubRepoList = {
  username: string;
  /* when GitHub gave it, as an ISO time */
  readAt: string;
  repos: GithubRepo[];
};

export type Settings = {
  hero: { status: string; lede: string; ticket: TicketItem[] };
  site: { footerLine: string; contactEmail: string; linksBio: string };
  /* audio is the address of an MP3 visitors may play */
  listening: { track: string; artist: string; audio?: string };
  /* kilometres run each day, Monday first; 0 is a rest day */
  runWeek: { km: number[]; pace: string };
  /* the experience timeline's axis */
  timelineAxis: { from: number; to: number; labels: string[] };
  github: GithubSettings;
  sections: SectionSettings;
  avatar: AvatarSettings;
  /* not edited: written when the admin reads GitHub */
  githubRepos: GithubRepoList;
};

export type SettingKey = keyof Settings;

export const settings = pgTable("settings", {
  key: text("key").$type<SettingKey>().primaryKey(),
  value: jsonb("value").$type<Settings[SettingKey]>().notNull(),
  ...timestamps,
});

export const contactMessages = pgTable("contact_messages", {
  id,
  name: text("name").notNull(),
  email: text("email").notNull(),
  project: text("project").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  /* null until opened in the admin */
  readAt: timestamp("read_at", { withTimezone: true }),
});
