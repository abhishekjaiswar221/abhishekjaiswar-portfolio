/* The content the pages read. Pages are rendered ahead of time and again after
   the admin saves, so these run then and not for each visitor. `cache` lets
   several parts of one page share a read. */
import "server-only";
import { createDb } from "@repo/db";
import { cache } from "react";
import { EMPTY_SETTINGS, orEmpty } from "./empty";
import * as query from "./queries";

export const getDb = cache(() => {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not set. See apps/web/.env.example.");
  }
  return createDb(url);
});

/* one read of the database; one with no tables yet reads as empty */
const reader = <T>(
  list: (db: ReturnType<typeof getDb>) => Promise<T>,
  empty: NoInfer<T>,
) => cache(() => orEmpty(() => list(getDb()), empty));

export const getSettings = reader(query.readSettings, EMPTY_SETTINGS);
export const getSocials = reader(query.listSocials, []);
export const getLinkRows = reader(query.listLinkRows, []);
export const getProjects = reader(query.listProjects, []);
export const getRepos = reader(query.listRepos, []);
export const getProducts = reader(query.listProducts, []);
export const getServices = reader(query.listServices, []);
export const getSteps = reader(query.listSteps, []);
export const getTestimonials = reader(query.listTestimonials, []);
export const getJobs = reader(query.listJobs, []);
export const getStack = reader(query.listStack, []);
export const getPhotos = reader(query.listPhotos, []);
export const getWatching = reader(query.listWatching, []);
export const getPins = reader(query.listPins, []);
export const getNotes = reader(query.listNotes, []);
export const getWrittenNotes = reader(query.listWrittenNotes, []);
export const getLastChanges = reader(query.lastChanges, {
  "/": undefined,
  "/projects": undefined,
  "/notes": undefined,
  "/links": undefined,
});
export const getNote = cache((slug: string) =>
  orEmpty(() => query.findNote(getDb(), slug), undefined),
);
