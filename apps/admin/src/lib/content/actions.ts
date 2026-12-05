"use server";

/* Anyone can POST to a server action, so each one checks who is asking and
   treats every argument as untrusted. */
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { getDb } from "@/lib/db";
import { refreshSite } from "@/lib/site";
import type { FormState } from "./fields";
import { fieldErrors, parseId, readForm } from "./form";
import { siteBehind } from "./notices";
import { findResource } from "./resources";
import { findSetting } from "./settings";
import {
  brokenConstraint,
  createEntry,
  deleteEntry,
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

/* off keeps the entry here and leaves it off the site */
export async function setEntryActive(
  slug: string,
  id: unknown,
  active: unknown,
): Promise<{ problem?: string }> {
  await requireAdmin();
  const resource = resourceFor(slug);
  if (!resource.table.active || typeof active !== "boolean") {
    throw new Error("This can't be switched on or off.");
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
