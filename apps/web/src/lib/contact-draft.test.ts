import { describe, expect, it } from "vitest";
import { clearDraft, DRAFT_KEY, readDraft, saveDraft } from "./contact-draft";

function memory(initial?: string) {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(DRAFT_KEY, initial);
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  } as Storage;
  return { items, store: () => storage };
}

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
};

describe("contact draft", () => {
  it("gives back what was typed, and nothing but the form's fields", () => {
    const { store } = memory();
    saveDraft(
      form({ name: "Asha ", project: "A tool\n", website: "x" }),
      store,
    );
    expect(readDraft(store)).toEqual({ name: "Asha ", project: "A tool\n" });
  });

  it("is dropped once cleared or emptied", () => {
    const { items, store } = memory();
    saveDraft(form({ name: "Asha" }), store);
    saveDraft(form({ name: "" }), store);
    expect(items.size).toBe(0);
    saveDraft(form({ name: "Asha" }), store);
    clearDraft(store);
    expect(items.size).toBe(0);
  });

  it("ignores what it cannot read", () => {
    for (const kept of ["not json", "null", "7", '{"name":4}']) {
      expect(readDraft(memory(kept).store)).toEqual({});
    }
  });

  it("carries on when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    expect(readDraft(blocked)).toEqual({});
    expect(() => saveDraft(form({ name: "Asha" }), blocked)).not.toThrow();
  });
});
