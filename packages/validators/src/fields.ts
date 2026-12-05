/* Building blocks for form input. Everything arrives from a form as a string,
   possibly padded or missing, and leaves as the value the database stores. */
import { z } from "zod";

const required = "Fill this in.";

const input = () => z.string({ error: required }).trim();

const tooLong = (max: number) => `Keep this under ${max} characters.`;

/* a line or a paragraph that must be there */
export const text = (max = 200) =>
  input().min(1, required).max(max, tooLong(max));

/* may be left empty, which stores null */
export const optionalText = (max = 200) =>
  z
    .string()
    .trim()
    .max(max, tooLong(max))
    .default("")
    .transform((value) => value || null);

/* may be left empty, for columns that store an empty string */
export const blankText = (max = 200) =>
  z.string().trim().max(max, tooLong(max)).default("");

const within = (min: number, max: number) =>
  z.number().min(min, `Use ${min} or more.`).max(max, `Use ${max} or less.`);

export const wholeNumber = (min: number, max: number) =>
  input()
    .min(1, required)
    .regex(/^-?\d+$/, "Enter a whole number.")
    .transform(Number)
    .pipe(within(min, max));

export const optionalWholeNumber = (min: number, max: number) =>
  z
    .string()
    .trim()
    .default("")
    .transform((value, context) => {
      if (value === "") return null;
      const result = wholeNumber(min, max).safeParse(value);
      if (result.success) return result.data;
      /* a union would only say "Invalid input" */
      context.addIssue({
        code: "custom",
        message: result.error.issues[0]!.message,
      });
      return z.NEVER;
    });

export const decimal = (min: number, max: number) =>
  input()
    .min(1, required)
    .regex(/^-?\d+(\.\d+)?$/, "Enter a number, such as 18.52.")
    .transform(Number)
    .pipe(within(min, max));

export const choice = <const T extends readonly [string, ...string[]]>(
  values: T,
) => z.enum(values, { error: "Choose one." });

/* YYYY-MM-DD, as a date input sends it */
export const day = () => z.iso.date({ error: "Pick a date." });

/* a checkbox sends "on" when ticked and nothing otherwise */
export const checkbox = () =>
  z
    .enum(["", "on"])
    .default("")
    .transform((value) => value === "on");

const parts = (value: string, separator: RegExp) =>
  value
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

/* "next.js, node, postgres" */
export const commaList = ({ min = 0, max = 20 } = {}) =>
  z
    .string()
    .default("")
    .transform((value) => parts(value, /[,\n]/))
    .pipe(
      z
        .array(z.string().max(60, "Keep each item under 60 characters."))
        .min(min, "Add at least one.")
        .max(max, `Use ${max} items or fewer.`),
    );

/* one item per line, for values that hold commas themselves */
export const lines = <T extends z.ZodType<unknown, string>>(
  item: T,
  { min = 0, max = 40 } = {},
) =>
  z
    .string()
    .default("")
    .transform((value) => parts(value, /\n/))
    .pipe(
      z
        .array(item)
        .min(min, "Add at least one line.")
        .max(max, `Use ${max} lines or fewer.`),
    );

const HTTPS = /^https:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/;
/* a path on this site: one leading slash, so never another host */
const SITE_PATH = /^\/(?![/\\])\S*$/;

const isHttps = (value: string) => HTTPS.test(value) && URL.canParse(value);

export const httpsUrl = () =>
  text(500).refine(isHttps, "Enter a full address starting with https://");

export const optionalHttpsUrl = () =>
  optionalText(500).refine(
    (value) => value === null || isHttps(value),
    "Enter a full address starting with https://",
  );

/* a route on this site ("/notes") or a full address */
export const siteHref = () =>
  text(500).refine(
    (value) => SITE_PATH.test(value) || isHttps(value),
    "Start with / for a page on this site, or use https://",
  );

/* every image on the site is WebP */
export const webpImage = () =>
  text(500).refine(
    (value) =>
      (SITE_PATH.test(value) || isHttps(value)) &&
      /\.webp$/.test(value.split("?")[0] ?? ""),
    "Use a .webp image: a path such as /img/name.webp, or an https:// address.",
  );

export const optionalWebpImage = () =>
  optionalText(500).refine(
    (value) => value === null || webpImage().safeParse(value).success,
    "Use a .webp image: upload one, or give an https:// address.",
  );

/* may be left empty: the track then has nothing to play */
export const optionalMp3 = () =>
  optionalText(500).refine(
    (value) =>
      value === null ||
      ((SITE_PATH.test(value) || isHttps(value)) &&
        /\.mp3$/.test(value.split("?")[0] ?? "")),
    "Use a .mp3 file: upload one, or give an https:// address.",
  );

export const hexColour = () =>
  text(7).regex(/^#[0-9a-fA-F]{6}$/, "Use a colour such as #3178C6.");

export const email = () =>
  input()
    .min(1, required)
    .max(254, tooLong(254))
    .pipe(z.email("Enter an email address."));
