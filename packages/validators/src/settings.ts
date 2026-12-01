/* One schema for each value that exists once. Each turns its form into the
   shape the settings table stores. */
import { z } from "zod";
import { commaList, decimal, email, lines, text, wholeNumber } from "./fields";

/* "now playing | Aruarian Dance" or "this week | 21 km | run" */
const ticketItem = z.string().transform((line, context) => {
  const [label = "", value = "", after = "", ...more] = line
    .split("|")
    .map((part) => part.trim());
  const problem =
    !label || !value || more.length > 0
      ? "write it as label | value"
      : label.length > 30 || value.length > 60 || after.length > 30
        ? "make it shorter"
        : null;
  if (problem) {
    context.addIssue({ code: "custom", message: `“${line}”: ${problem}.` });
    return z.NEVER;
  }
  return after ? { label, value, after } : { label, value };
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

export const listeningSchema = z.object({
  track: text(120),
  artist: text(120),
});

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
