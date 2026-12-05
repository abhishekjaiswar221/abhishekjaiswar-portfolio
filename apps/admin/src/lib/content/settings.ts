/* The values that exist once: for each, its form and how the stored value reads
   back into it. */
import {
  AVATAR_DEFAULTS,
  GITHUB_DEFAULTS,
  SECTION_DEFAULTS,
  type SettingKey,
  type Settings,
} from "@repo/db";
import {
  avatarSchema,
  githubSchema,
  heroSchema,
  listeningSchema,
  runWeekSchema,
  sectionsSchema,
  siteDetailsSchema,
  timelineAxisSchema,
  weekDays,
} from "@repo/validators";
import type { z } from "zod";
import type { Field, FormValues } from "./fields";

type Definition<K extends SettingKey> = {
  key: K;
  /* the URL segment */
  slug: string;
  title: string;
  /* where it shows on the site */
  place: string;
  fields: readonly Field[];
  schema: z.ZodType<Settings[K]>;
  toValues(value: Settings[K]): FormValues;
  /* what the form starts with when the site has a default for a value that has
     never been saved */
  initial?: Settings[K];
};

export type SettingForm = Definition<SettingKey>;

/* checks the schema against the stored shape, then forgets which key it is */
const defineSetting = <K extends SettingKey>(definition: Definition<K>) =>
  definition as unknown as SettingForm;

const capitalised = (word: string) => word[0]!.toUpperCase() + word.slice(1);

/* the order here is the order in the sidebar */
export const settingForms: SettingForm[] = [
  defineSetting({
    key: "hero",
    slug: "hero",
    title: "Hero",
    place: "Top of the home page; the ticket also shows on the links page",
    schema: heroSchema,
    fields: [
      {
        name: "status",
        label: "Status line",
        kind: "text",
        help: "Whether you are open for work, and from when.",
      },
      { name: "lede", label: "Introduction", kind: "textarea", rows: 3 },
      {
        name: "ticket",
        label: "Ticket",
        kind: "lines",
        rows: 4,
        help: "One item per line, written label | value. A third part prints after the value. To keep a line off the links page, add a fourth part, home only: label | value | | home only. A line labelled now playing always shows the track from Listening.",
      },
    ],
    toValues: ({ status, lede, ticket }) => ({
      status,
      lede,
      ticket: ticket
        .map(({ label, value, after = "", homeOnly }) => {
          if (homeOnly) return [label, value, after, "home only"].join(" | ");
          return [label, value, after].filter(Boolean).join(" | ");
        })
        .join("\n"),
    }),
  }),
  defineSetting({
    key: "site",
    slug: "site",
    title: "Footer and contact",
    place: "Footer, contact section and links page",
    schema: siteDetailsSchema,
    fields: [
      { name: "footerLine", label: "Footer line", kind: "text" },
      {
        name: "contactEmail",
        label: "Contact email",
        kind: "text",
        help: "Shown on the site for visitors to copy or write to.",
      },
      {
        name: "linksBio",
        label: "Links page introduction",
        kind: "textarea",
        rows: 3,
      },
    ],
    toValues: (value) => ({ ...value }),
  }),
  defineSetting({
    key: "avatar",
    slug: "avatar",
    title: "Profile picture",
    place: "The circle on the links page, this admin, and the icons of both",
    schema: avatarSchema,
    initial: AVATAR_DEFAULTS,
    fields: [
      {
        name: "photo",
        label: "Picture",
        kind: "portrait",
        optional: true,
        help: "An upload is cut to a square from the middle. It also shows in this admin and becomes the tab icon, cut to a circle, and the home-screen icon of both apps. A typed address makes no icons.",
      },
      {
        name: "show",
        label: "Show in the circle",
        kind: "select",
        options: [
          { value: "photo", label: "The picture" },
          { value: "initials", label: "Initials of your first and last name" },
        ],
        help: "In the circle and the icons. Without a picture the initials show either way. Browsers can take a while to change a tab icon.",
      },
    ],
    /* a removed picture is an empty box, not the address that was there before */
    toValues: ({ photo = "", show }) => ({ photo, show }),
  }),
  defineSetting({
    key: "sections",
    slug: "sections",
    title: "Sections",
    place: "Parts of the home page you can hide. Their content is kept",
    schema: sectionsSchema,
    initial: SECTION_DEFAULTS,
    fields: [
      {
        name: "offscreen",
        label: "Off-screen section",
        kind: "shown",
        help: "Photos, watching, running and listening together.",
      },
      { name: "running", label: "Running chart", kind: "shown" },
      {
        name: "listening",
        label: "Listening card",
        kind: "shown",
        help: "Hiding it also drops the now playing line from the tickets.",
      },
      { name: "globe", label: "Globe", kind: "shown" },
    ],
    toValues: (stored) =>
      Object.fromEntries(
        Object.entries({ ...SECTION_DEFAULTS, ...stored }).map(([name, on]) => [
          name,
          on ? "on" : "",
        ]),
      ),
  }),
  defineSetting({
    key: "listening",
    slug: "listening",
    title: "Listening",
    place: "The listening card on the home page, and its ticket",
    schema: listeningSchema,
    fields: [
      { name: "track", label: "Track", kind: "text" },
      { name: "artist", label: "Artist", kind: "text" },
      {
        name: "audio",
        label: "Music file",
        kind: "audio",
        optional: true,
        help: "An MP3 up to 15 MB. Visitors hear it only after pressing play. The ticket's now playing line follows this track and gets a play button too. Upload only music you have the right to share.",
      },
    ],
    /* no music is an empty box, not the address that was there before */
    toValues: (value) => ({ audio: "", ...value }),
  }),
  defineSetting({
    key: "runWeek",
    slug: "running",
    title: "Running",
    place: "The running chart on the home page; 0 is a rest day",
    schema: runWeekSchema,
    fields: [
      ...weekDays.map((day) => ({
        name: day,
        label: `${capitalised(day)}, km`,
        kind: "number" as const,
      })),
      {
        name: "pace",
        label: "Pace",
        kind: "text",
        help: "Such as 5:42 /km.",
      },
    ],
    toValues: ({ km, pace }) => ({
      ...Object.fromEntries(
        weekDays.map((day, index) => [day, String(km[index] ?? 0)]),
      ),
      pace,
    }),
  }),
  defineSetting({
    key: "github",
    slug: "github",
    title: "GitHub",
    place: "The activity section on the home page, and the projects page",
    schema: githubSchema,
    initial: GITHUB_DEFAULTS,
    fields: [
      { name: "show", label: "Show the activity section", kind: "checkbox" },
      {
        name: "username",
        label: "GitHub username",
        kind: "text",
        help: "The site also needs GITHUB_TOKEN in its settings. Without it nothing is read from GitHub.",
      },
      { name: "stats", label: "Totals", kind: "checkbox" },
      { name: "languages", label: "Most used languages", kind: "checkbox" },
      { name: "graph", label: "Contribution graph", kind: "checkbox" },
      { name: "commits", label: "Recent commits", kind: "checkbox" },
      {
        name: "commitCount",
        label: "Commits to list",
        kind: "number",
        help: "From 1 to 10. Merges and bot commits are never listed.",
      },
      {
        name: "repoList",
        label: "List my repos on the projects page",
        kind: "checkbox",
        help: "Public repos, forks aside. Entries under Repos show beside them. Give a repo the topic client, product or tool on GitHub to file it under that filter.",
      },
      {
        name: "hidden",
        label: "Repos to leave out",
        kind: "list",
        optional: true,
        help: "Repo names, separated by commas, or use the switches under Repos. They are left out of the projects page, languages and recent commits. Private repos are never listed.",
      },
    ],
    toValues: (stored) => {
      /* a value saved before a switch existed takes its default */
      const value = { ...GITHUB_DEFAULTS, ...stored };
      const tick = (on: boolean) => (on ? "on" : "");
      return {
        show: tick(value.show),
        username: value.username,
        stats: tick(value.stats),
        languages: tick(value.languages),
        graph: tick(value.graph),
        commits: tick(value.commits),
        commitCount: String(value.commitCount),
        repoList: tick(value.repoList),
        hidden: value.hidden.join(", "),
      };
    },
  }),
  defineSetting({
    key: "timelineAxis",
    slug: "timeline",
    title: "Timeline",
    place: "The years under the experience timeline on the home page",
    schema: timelineAxisSchema,
    fields: [
      { name: "from", label: "First year", kind: "number" },
      {
        name: "to",
        label: "Last year",
        kind: "number",
        help: "The right-hand end of the timeline.",
      },
      {
        name: "labels",
        label: "Labels",
        kind: "list",
        help: "Spread evenly under the timeline, such as 2019, 2022, now.",
      },
    ],
    toValues: ({ from, to, labels }) => ({
      from: String(from),
      to: String(to),
      labels: labels.join(", "),
    }),
  }),
];

/* a slug comes from a URL or a form, so it may be anything */
export const findSetting = (slug: string) =>
  settingForms.find((setting) => setting.slug === slug) ?? null;
