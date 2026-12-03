/* The content the pages read. Pages are rendered ahead of time and again after
   the admin saves, so these run then and not for each visitor. `cache` lets
   several parts of one page share a read. */
import "server-only";
import { createDb } from "@repo/db";
import { cache } from "react";
import * as query from "./queries";

export const getDb = cache(() => {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not set. See apps/web/.env.example.");
  }
  return createDb(url);
});

export const getSettings = cache(() => query.readSettings(getDb()));
export const getSocials = cache(() => query.listSocials(getDb()));
export const getLinkRows = cache(() => query.listLinkRows(getDb()));
export const getProjects = cache(() => query.listProjects(getDb()));
export const getRepos = cache(() => query.listRepos(getDb()));
export const getProducts = cache(() => query.listProducts(getDb()));
export const getServices = cache(() => query.listServices(getDb()));
export const getSteps = cache(() => query.listSteps(getDb()));
export const getTestimonials = cache(() => query.listTestimonials(getDb()));
export const getJobs = cache(() => query.listJobs(getDb()));
export const getStack = cache(() => query.listStack(getDb()));
export const getPhotos = cache(() => query.listPhotos(getDb()));
export const getWatching = cache(() => query.listWatching(getDb()));
export const getPins = cache(() => query.listPins(getDb()));
export const getNotes = cache(() => query.listNotes(getDb()));
export const getWrittenNotes = cache(() => query.listWrittenNotes(getDb()));
export const getNote = cache((slug: string) => query.findNote(getDb(), slug));
