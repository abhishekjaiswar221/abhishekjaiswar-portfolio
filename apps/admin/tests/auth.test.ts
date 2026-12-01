/* Runs the real sign-in flow against a throwaway database, with GitHub's three
   endpoints answered locally. */
import { account, session, user } from "@repo/db";
import { createTestDb } from "@repo/db/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createAuth, holdsAdminAccount } from "../src/lib/auth/create-auth";
import { signInError } from "../src/lib/auth/errors";

const baseURL = "http://localhost:3001";
const ADMIN = { id: 1001, login: "owner", email: "owner@example.com" };
const STRANGER = { id: 2002, login: "stranger", email: "stranger@example.com" };

let testDb: Awaited<ReturnType<typeof createTestDb>>;

beforeEach(async () => {
  testDb = await createTestDb();
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await testDb.close();
});

const authFor = (adminGithubId: string) =>
  createAuth({
    db: testDb.db,
    baseURL,
    secret: "test-secret-that-is-long-enough-to-be-accepted",
    githubClientId: "test-client",
    githubClientSecret: "test-client-secret",
    adminGithubId,
  });

function answerAsGitHub(person: typeof ADMIN) {
  vi.stubGlobal("fetch", async (input: string | URL | Request) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.pathname === "/login/oauth/access_token") {
      return Response.json({ access_token: "token", token_type: "bearer" });
    }
    if (url.pathname === "/user") {
      return Response.json({ ...person, name: person.login, avatar_url: "" });
    }
    if (url.pathname === "/user/emails") {
      return Response.json([
        { email: person.email, primary: true, verified: true },
      ]);
    }
    throw new Error(`Unexpected request to ${url}`);
  });
}

const cookiesFrom = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");

/* starts a sign-in, then comes back from GitHub as that person */
async function signIn(
  auth: ReturnType<typeof createAuth>,
  person: typeof ADMIN,
) {
  answerAsGitHub(person);
  const start = await auth.api.signInSocial({
    body: {
      provider: "github",
      callbackURL: "/",
      errorCallbackURL: "/sign-in",
    },
    asResponse: true,
  });
  const { url } = (await start.json()) as { url: string };
  const state = new URL(url).searchParams.get("state");
  const response = await auth.handler(
    new Request(
      `${baseURL}/api/auth/callback/github?code=code&state=${state}`,
      { headers: { cookie: cookiesFrom(start) } },
    ),
  );
  return {
    location: response.headers.get("location"),
    cookie: cookiesFrom(response),
  };
}

describe("GitHub sign-in", () => {
  test("lets the admin in", async () => {
    const auth = authFor(String(ADMIN.id));
    const { location, cookie } = await signIn(auth, ADMIN);

    expect(location).toBe("/");
    const current = await auth.api.getSession({
      headers: new Headers({ cookie }),
    });
    expect(current?.user.email).toBe(ADMIN.email);
    expect(
      await holdsAdminAccount(testDb.db, current!.user.id, String(ADMIN.id)),
    ).toBe(true);
  });

  test("stores GitHub's token encrypted", async () => {
    await signIn(authFor(String(ADMIN.id)), ADMIN);

    const [stored] = await testDb.db.select().from(account);
    expect(stored?.accessToken).toBeTruthy();
    expect(stored?.accessToken).not.toBe("token");
  });

  test("lets the admin in a second time", async () => {
    const auth = authFor(String(ADMIN.id));
    await signIn(auth, ADMIN);
    const { location } = await signIn(auth, ADMIN);

    expect(location).toBe("/");
    expect(await testDb.db.select().from(user)).toHaveLength(1);
  });

  test("turns every other account away and stores nothing", async () => {
    const auth = authFor(String(ADMIN.id));
    const { location } = await signIn(auth, STRANGER);

    expect(location).toContain("/sign-in?error=not_the_admin");
    expect(await testDb.db.select().from(user)).toHaveLength(0);
    expect(await testDb.db.select().from(account)).toHaveLength(0);
    expect(await testDb.db.select().from(session)).toHaveLength(0);
  });

  test("does not trust a matching email address", async () => {
    const auth = authFor(String(ADMIN.id));
    await signIn(auth, ADMIN);
    const { location } = await signIn(auth, {
      ...STRANGER,
      email: ADMIN.email,
    });

    expect(location).toContain("/sign-in?error=");
    expect(await testDb.db.select().from(account)).toHaveLength(1);
    expect(await testDb.db.select().from(session)).toHaveLength(1);
  });

  test("shuts old sessions out when the allowed account changes", async () => {
    const before = authFor(String(ADMIN.id));
    const { cookie } = await signIn(before, ADMIN);
    const after = authFor(String(STRANGER.id));
    const current = await after.api.getSession({
      headers: new Headers({ cookie }),
    });

    expect(
      await holdsAdminAccount(testDb.db, current!.user.id, String(STRANGER.id)),
    ).toBe(false);
    const again = await signIn(after, ADMIN);
    expect(again.location).toContain("/sign-in?error=not_the_admin");
  });

  test("offers no password sign-up", async () => {
    const response = await authFor(String(ADMIN.id)).handler(
      new Request(`${baseURL}/api/auth/sign-up/email`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: baseURL },
        body: JSON.stringify({
          name: "x",
          email: "x@example.com",
          password: "a-long-enough-password",
        }),
      }),
    );

    expect(response.ok).toBe(false);
    expect(await testDb.db.select().from(user)).toHaveLength(0);
  });
});

describe("sign-in error messages", () => {
  test("explains the codes it knows and stays vague about the rest", () => {
    expect(signInError(undefined)).toBeNull();
    expect(signInError("not_the_admin")).toMatch(/not allowed/);
    expect(signInError("toString")).toBe("Sign-in failed. Try again.");
    expect(signInError(["not_the_admin"])).toBe("Sign-in failed. Try again.");
  });
});
