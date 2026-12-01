/* One schema for each kind of work content, matching its database table */
import { z } from "zod";
import {
  blankText,
  checkbox,
  choice,
  commaList,
  day,
  hexColour,
  lines,
  optionalHttpsUrl,
  optionalWholeNumber,
  text,
  webpImage,
  wholeNumber,
} from "./fields";

/* the largest number an integer column holds, rounded down */
const MANY = 1_000_000_000;

export const projectSchema = z.object({
  no: wholeNumber(1, 9999),
  date: day(),
  title: text(120),
  status: choice(["live", "shipping", "archived"]),
  outcomeValue: wholeNumber(0, MANY),
  outcomeSuffix: blankText(12),
  outcomeText: text(120),
  stack: commaList({ min: 1, max: 12 }),
  shot: webpImage(),
  siteUrl: optionalHttpsUrl(),
  codeUrl: optionalHttpsUrl(),
});

export const repoSchema = z.object({
  /* the characters GitHub allows in a repository name */
  name: text(100).regex(
    /^[\w.-]+$/,
    "Use letters, numbers, dots, hyphens and underscores.",
  ),
  description: text(300),
  kind: choice(["client", "product", "tool"]),
  topics: commaList({ max: 20 }),
  language: text(40),
  stars: optionalWholeNumber(0, MANY),
  pushedOn: day(),
  archived: checkbox(),
  homepage: optionalHttpsUrl(),
  codeUrl: optionalHttpsUrl(),
});

export const productSchema = z.object({
  name: text(80),
  years: text(40),
  blurb: text(200),
  status: choice(["live", "archived"]),
});

const year = () => wholeNumber(1990, 2100);

export const jobSchema = z
  .object({
    role: text(80),
    org: text(80),
    years: text(40),
    line: text(240),
    logoSrc: webpImage(),
    logoWidth: wholeNumber(1, 600),
    logoHeight: wholeNumber(1, 200),
    spanFrom: year(),
    spanTo: year(),
  })
  .refine((job) => job.spanTo > job.spanFrom, {
    path: ["spanTo"],
    message: "Use a year after the first one.",
  });

/* the drawing commands of an SVG <path>, and nothing that could be markup */
const pathData = z
  .string()
  .max(20_000, "This path is too long.")
  .regex(
    /^[Mm][MmZzLlHhVvCcSsQqTtAaEe\d\s,.+-]*$/,
    "Paste only the d value of each path, starting with M.",
  );

export const toolSchema = z.object({
  section: text(40),
  name: text(60),
  brand: hexColour(),
  brandDark: hexColour(),
  viewBox: text(60).regex(
    /^(-?\d+(\.\d+)? ){2}\d+(\.\d+)? \d+(\.\d+)?$/,
    "Use four numbers, such as 0 0 24 24.",
  ),
  paths: lines(pathData, { min: 1, max: 20 }),
});

export const testimonialSchema = z.object({
  quote: text(600),
  name: text(80),
  role: text(120),
});

export const serviceSchema = z.object({
  title: text(80),
  text: text(400),
});

export const processStepSchema = z.object({
  title: text(80),
  text: text(400),
});
