"use server";

/* Anyone can POST to a server action, so each one checks who is asking and
   treats every argument as untrusted. */
import { GITHUB_DEFAULTS, type GithubSettings } from "@repo/db";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { refreshSite } from "@/lib/site";
import type { FormState } from "./fields";
import { fieldErrors, parseId, readForm } from "./form";
import { listGithubRepos } from "./github-repos";
import { siteBehind } from "./notices";
import { findResource } from "./resources";
import { findSetting } from "./settings";
import {
  brokenConstraint,
  createEntry,
  deleteEntry,
  getSetting,
  orderEntries,
  saveSetting,
  updateEntry,
} from "./store";

function resourceFor(slug: string) {
  const resource = findResource(slug);
  if (!resource) throw new Error("Unknown kind of content.");
  return resource;
}

const gone = "This entry no longer exists. It may have been deleted.";

/* After any change: the admin's own screens, then the public site. The answer is
   whether the site heard. */
async function publish() {
  revalidatePath("/", "layout");
  return refreshSite();
}

/* added to a list's address, which then says the site is behind */
const staleFlag = (told: boolean) => (told ? "" : "&site=stale");

/* id is null for a new entry */
export async function saveEntry(
  slug: string,
  id: number | null,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  await requireAdmin();
  const resource = resourceFor(slug);
  const values = readForm(resource.fields, data);
  const parsed = resource.schema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  let saved: number;
  try {
    if (id === null) {
      saved = await createEntry(getDb(), resource, parsed.data);
    } else {
      const rowId = parseId(id);
      const found =
        rowId !== null &&
        (await updateEntry(getDb(), resource, rowId, parsed.data));
      if (!found) return { message: gone, values };
      saved = rowId;
    }
  } catch (error) {
    const field = resource.taken?.[brokenConstraint(error) ?? ""];
    if (!field) throw error;
    return { errors: { [field]: "Another entry already uses this." }, values };
  }
  const told = await publish();
  redirect(`/content/${resource.slug}?saved=${saved}${staleFlag(told)}`);
}

/* stays on the form, which then says it was saved */
export async function saveSettings(
  slug: string,
  _previous: FormState,
  data: FormData,
): Promise<FormState> {
  await requireAdmin();
  const setting = findSetting(slug);
  if (!setting) throw new Error("Unknown setting.");
  const values = readForm(setting.fields, data);
  const parsed = setting.schema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  await saveSetting(getDb(), setting.key, parsed.data);
  const told = await publish();
  return {
    notice: told ? "Saved." : `Saved. ${siteBehind}`,
    values: setting.toValues(parsed.data),
  };
}

export async function removeEntry(slug: string, id: number) {
  await requireAdmin();
  const resource = resourceFor(slug);
  const rowId = parseId(id);
  if (rowId !== null) await deleteEntry(getDb(), resource, rowId);
  const told = await publish();
  redirect(`/content/${resource.slug}?deleted=1${staleFlag(told)}`);
}

/* a hidden entry stays here and is left off the website */
export async function setEntryActive(
  slug: string,
  id: unknown,
  active: unknown,
): Promise<{ problem?: string }> {
  await requireAdmin();
  const resource = resourceFor(slug);
  if (!resource.table.active || typeof active !== "boolean") {
    throw new Error("This can't be hidden or shown.");
  }
  const rowId = parseId(id);
  const found =
    rowId !== null && (await updateEntry(getDb(), resource, rowId, { active }));
  if (!found) {
    refresh();
    return { problem: gone };
  }
  const told = await publish();
  refresh();
  return told ? {} : { problem: siteBehind };
}

/* Reads GitHub now, for the admin's list and for the site, whatever either has
   stored */
export async function refreshGithubRepos(): Promise<{ problem?: string }> {
  await requireAdmin();
  const db = getDb();
  const stored = (await getSetting(db, "github"))?.value;
  const { username } = {
    ...GITHUB_DEFAULTS,
    ...(stored as GithubSettings | undefined),
  };
  const listing = await listGithubRepos(db, username, {
    token: process.env.GITHUB_TOKEN?.trim(),
    fresh: true,
  });
  if (listing.problem) return { problem: listing.problem };
  /* rebuilding the site's pages makes it read GitHub again too */
  const told = await publish();
  refresh();
  return told ? {} : { problem: siteBehind };
}

/* shows or leaves out one GitHub repo, by its name */
export async function setRepoShown(
  name: unknown,
  shown: unknown,
): Promise<{ problem?: string }> {
  await requireAdmin();
  if (
    typeof name !== "string" ||
    !/^[\w.-]{1,100}$/.test(name) ||
    typeof shown !== "boolean"
  ) {
    throw new Error("That is not a repo that can be hidden or shown.");
  }
  const stored = (await getSetting(getDb(), "github"))?.value;
  const github = {
    ...GITHUB_DEFAULTS,
    ...(stored as GithubSettings | undefined),
  };
  const others = github.hidden.filter(
    (other) => other.toLowerCase() !== name.toLowerCase(),
  );
  const hidden = shown ? others : [...others, name];
  await saveSetting(getDb(), "github", { ...github, hidden });
  const told = await publish();
  refresh();
  return told ? {} : { problem: siteBehind };
}

/* the whole list's ids, in their new order */
export async function reorderEntries(
  slug: string,
  ids: unknown,
): Promise<{ problem?: string }> {
  await requireAdmin();
  const resource = resourceFor(slug);
  const wanted = Array.isArray(ids) ? ids.map(parseId) : [];
  const saved =
    wanted.every((id) => id !== null) &&
    (await orderEntries(getDb(), resource, wanted));
  if (!saved) {
    refresh();
    return {
      problem:
        "This list has changed since it was loaded, so the order wasn't saved.",
    };
  }
  const told = await publish();
  refresh();
  return told ? {} : { problem: siteBehind };
}
