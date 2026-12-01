/* One schema for each kind of off-screen content */
import { z } from "zod";
import { decimal, text, webpImage, wholeNumber } from "./fields";

export const photoSchema = z.object({
  src: webpImage(),
  alt: text(200),
  caption: text(60),
});

export const watchingSchema = z.object({
  title: text(120),
  note: text(60),
});

export const pinSchema = z.object({
  name: text(60),
  year: wholeNumber(1950, 2100),
  lat: decimal(-90, 90),
  lon: decimal(-180, 180),
  photo: webpImage(),
  note: text(200),
});
