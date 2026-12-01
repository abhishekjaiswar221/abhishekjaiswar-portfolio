/* The schema for a note, matching its database table */
import { z } from "zod";
import {
  choice,
  day,
  optionalText,
  text,
  webpImage,
  wholeNumber,
} from "./fields";

/* the same rule the database checks */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/* code samples may show Markdown without meaning it */
const withoutCode = (markdown: string) =>
  markdown
    .replace(/^(```|~~~)[\s\S]*?(^\1|(?![\s\S]))/gm, "")
    .replace(/`[^`\n]*`/g, "");

/* the address in every ![description](address "caption") */
const imageAddresses = (markdown: string) =>
  Array.from(
    withoutCode(markdown).matchAll(/!\[[^\]]*\]\(\s*<?([^\s)>]*)/g),
    (match) => match[1]!,
  );

/* Markdown, or null while the note is not written yet */
const noteBody = z
  .string()
  .max(100_000, "Keep this under 100000 characters.")
  .default("")
  .transform((value) => (value.trim() ? value.trimEnd() : null))
  .superRefine((value, context) => {
    const wrong = imageAddresses(value ?? "").find(
      (address) => !webpImage().safeParse(address).success,
    );
    if (wrong !== undefined) {
      context.addIssue({
        code: "custom",
        message: `Images must be WebP, by a path such as /img/name.webp or an https:// address. Check "${wrong}".`,
      });
    }
  });

export const noteSchema = z.object({
  slug: text(100).regex(
    SLUG,
    "Use lower case letters, numbers and hyphens, such as my-first-note.",
  ),
  date: day(),
  title: text(160),
  summary: text(300),
  category: text(30),
  minutes: wholeNumber(1, 600),
  status: choice(["draft", "published"]),
  body: noteBody,
  cta: optionalText(200),
});
