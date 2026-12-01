/* The inbox against the real table, through its server actions */
import { contactMessages } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  keepUnread,
  openMessage,
  removeMessage,
} from "../src/lib/content/message-actions";
import {
  countMessages,
  getMessage,
  listMessages,
  replyHref,
} from "../src/lib/content/messages";

const mocks = vi.hoisted(() => ({
  signedIn: true,
  db: undefined as unknown,
  revalidatePath: vi.fn(),
}));

/* like Next's redirect(), these stop the action by throwing */
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect ${url}`);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));
vi.mock("@/lib/auth/dal", () => ({
  requireAdmin: async () => {
    if (!mocks.signedIn) throw new Error("redirect /sign-in");
  },
}));

let testDb: Awaited<ReturnType<typeof createTestDb>>;
let older: number;
let newer: number;

beforeEach(async () => {
  testDb = await createTestDb();
  mocks.db = testDb.db;
  mocks.signedIn = true;
  vi.clearAllMocks();
  const rows = await testDb.db
    .insert(contactMessages)
    .values([
      {
        name: "Asha",
        email: "asha@example.com",
        project: "A booking app.",
        createdAt: new Date("2026-11-01T10:00:00Z"),
      },
      {
        name: "Ravi",
        email: "ravi@example.com",
        project: "A dashboard.",
        createdAt: new Date("2026-11-20T10:00:00Z"),
      },
    ])
    .returning({ id: contactMessages.id });
  [older, newer] = rows.map((row) => row.id) as [number, number];
});

afterEach(async () => {
  await testDb.close();
});

const readAt = async (id: number) => (await getMessage(testDb.db, id))!.readAt;

describe("the inbox", () => {
  test("lists the newest first and counts the unread", async () => {
    const names = (await listMessages(testDb.db)).map((row) => row.name);

    expect(names).toEqual(["Ravi", "Asha"]);
    expect(await countMessages(testDb.db)).toEqual({ total: 2, unread: 2 });
  });

  test("marks an opened message and keeps the first time", async () => {
    await openMessage(older);
    const first = await readAt(older);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await openMessage(older);

    expect(first).toBeInstanceOf(Date);
    expect(await readAt(older)).toEqual(first);
    expect(await readAt(newer)).toBeNull();
    expect(await countMessages(testDb.db)).toEqual({ total: 2, unread: 1 });
    expect(mocks.revalidatePath).toHaveBeenCalled();
  });

  test("can mark it unread again", async () => {
    await openMessage(older);

    await expect(keepUnread(older)).rejects.toThrow(
      "redirect /messages?unread=1",
    );
    expect(await readAt(older)).toBeNull();
  });

  test("deletes only the chosen message", async () => {
    await expect(removeMessage(older)).rejects.toThrow(
      "redirect /messages?deleted=1",
    );

    expect((await listMessages(testDb.db)).map((row) => row.id)).toEqual([
      newer,
    ]);
  });

  test("changes nothing for an id that is not one", async () => {
    const before = await listMessages(testDb.db);

    await openMessage("1 or 1=1" as unknown as number);
    await expect(removeMessage(-1)).rejects.toThrow("redirect");

    expect(await listMessages(testDb.db)).toEqual(before);
  });

  test("is closed to a visitor who is not signed in", async () => {
    const before = await listMessages(testDb.db);
    mocks.signedIn = false;

    for (const call of [openMessage, keepUnread, removeMessage]) {
      await expect(call(older)).rejects.toThrow("redirect /sign-in");
    }
    expect(await listMessages(testDb.db)).toEqual(before);
  });
});

describe("the reply address", () => {
  test("is a plain mail link", () => {
    expect(replyHref("asha+work@example.com")).toBe(
      "mailto:asha%2Bwork@example.com?subject=Your%20project",
    );
  });

  test("cannot be made to copy anyone in", () => {
    const href = replyHref("a@b.com?bcc=c@d.com&body=hi");

    expect(href.match(/\?/g)).toHaveLength(1);
    expect(href).not.toContain("&");
  });
});
