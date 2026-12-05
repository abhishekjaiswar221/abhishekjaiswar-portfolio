/* One schema for each value that exists once. Each turns its form into the
   shape the settings table stores. */
import { z } from "zod";
import {
  checkbox,
  commaList,
  decimal,
  email,
  lines,
  optionalMp3,
  optionalWebpImage,
  text,
  wholeNumber,
} from "./fields";

/* "now playing | Aruarian Dance" or "this week | 21 km | run". A fourth part,
   "home only", leaves the line off the links page. */
const ticketItem = z.string().transform((line, context) => {
  const [label = "", value = "", after = "", flag = "", ...more] = line
    .split("|")
    .map((part) => part.trim());
  const homeOnly = flag.toLowerCase() === "home only";
  const problem =
    !label || !value || more.length > 0
      ? "write it as label | value"
      : flag && !homeOnly
        ? "the fourth part can only be “home only”"
        : label.length > 30 || value.length > 60 || after.length > 30
          ? "make it shorter"
          : null;
  if (problem) {
    context.addIssue({ code: "custom", message: `“${line}”: ${problem}.` });
    return z.NEVER;
  }
  return {
    label,
    value,
    ...(after && { after }),
    ...(homeOnly && { homeOnly }),
  };
});

const unique = (values: string[]) => new Set(values).size === values.length;

export const heroSchema = z.object({
  status: text(80),
  lede: text(300),
  ticket: lines(ticketItem, { min: 1, max: 6 }).refine(
    (items) => unique(items.map((item) => item.label)),
    "Give each line its own label.",
  ),
});

export const siteDetailsSchema = z.object({
  footerLine: text(120),
  contactEmail: email(),
  linksBio: text(300),
});

/* an uploaded profile picture, which has icons beside it: a square one, and for
   `avatar` uploads a round one too. A typed address has none, and the usual
   icons stay. */
const PORTRAIT = /^\/media\/(portrait|avatar)-[a-z0-9]+\.webp$/;

export const avatarSchema = z
  .object({
    photo: optionalWebpImage(),
    show: z.enum(["photo", "initials"], "Choose one of the two."),
  })
  .transform(({ photo, show }) => {
    const uploaded = photo?.match(PORTRAIT)?.[1];
    return {
      ...(photo && { photo }),
      ...(photo && uploaded && { icon: photo.replace(/\.webp$/, ".png") }),
      ...(photo &&
        uploaded === "avatar" && {
          tabIcon: photo.replace(/\.webp$/, "-round.png"),
        }),
      show,
    };
  });

export const listeningSchema = z
  .object({ track: text(120), artist: text(120), audio: optionalMp3() })
  .transform(({ audio, ...listening }) => ({
    ...listening,
    ...(audio && { audio }),
  }));

export const weekDays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const kilometres = () => decimal(0, 200);

/* one box for each day in the form, a list Monday first in the database */
export const runWeekSchema = z
  .object({
    monday: kilometres(),
    tuesday: kilometres(),
    wednesday: kilometres(),
    thursday: kilometres(),
    friday: kilometres(),
    saturday: kilometres(),
    sunday: kilometres(),
    pace: text(30),
  })
  .transform((week) => ({
    km: weekDays.map((day) => week[day]),
    pace: week.pace,
  }));

const year = () => wholeNumber(1990, 2100);

export const timelineAxisSchema = z
  .object({
    from: year(),
    to: year(),
    labels: commaList({ min: 2, max: 10 }).refine(
      unique,
      "Each label can appear once.",
    ),
  })
  .refine((axis) => axis.to > axis.from, {
    path: ["to"],
    message: "Use a year after the first one.",
  });

/* a switch sends "on" like a ticked box */
export const sectionsSchema = z.object({
  offscreen: checkbox(),
  running: checkbox(),
  listening: checkbox(),
  globe: checkbox(),
});

export const githubSchema = z.object({
  show: checkbox(),
  username: text(39).regex(
    /^[a-z\d](?:[a-z\d]|-(?=[a-z\d]))*$/i,
    "Enter the username alone, such as octocat.",
  ),
  stats: checkbox(),
  languages: checkbox(),
  graph: checkbox(),
  commits: checkbox(),
  commitCount: wholeNumber(1, 10),
  repoList: checkbox(),
  hidden: commaList({ max: 500 }),
});
