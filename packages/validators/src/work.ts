/* One schema for each kind of work content, matching its database table */
import { z } from "zod";
import { text } from "./fields";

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
