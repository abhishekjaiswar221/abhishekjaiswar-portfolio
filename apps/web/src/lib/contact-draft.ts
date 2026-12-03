/* Keeps what a visitor has typed in the contact form, so a refresh or a look at
   another page does not lose it. It stays in that browser tab and goes when the
   tab closes. Storage can be blocked or full; the form works without it. */
import { CONTACT_FIELDS, CONTACT_LIMITS, type ContactValues } from "./contact";

export const DRAFT_KEY = "fn-contact-draft";

type Store = () => Storage;
const tab: Store = () => window.sessionStorage;

export function readDraft(store: Store = tab): Partial<ContactValues> {
  try {
    const kept: unknown = JSON.parse(store().getItem(DRAFT_KEY) ?? "null");
    if (typeof kept !== "object" || kept === null) return {};
    const draft: Partial<ContactValues> = {};
    for (const field of CONTACT_FIELDS) {
      const value = (kept as Record<string, unknown>)[field];
      if (typeof value === "string" && value) {
        draft[field] = value.slice(0, CONTACT_LIMITS[field]);
      }
    }
    return draft;
  } catch {
    return {};
  }
}

/* kept as typed, spaces and all; nothing is kept once every field is empty */
export function saveDraft(data: FormData, store: Store = tab) {
  const typed = CONTACT_FIELDS.map((field) => [
    field,
    String(data.get(field) ?? ""),
  ]);
  if (typed.every(([, value]) => !value)) return clearDraft(store);
  try {
    store().setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(typed)));
  } catch {}
}

export function clearDraft(store: Store = tab) {
  try {
    store().removeItem(DRAFT_KEY);
  } catch {}
}
