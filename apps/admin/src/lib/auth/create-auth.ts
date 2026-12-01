/* The sign-in rules: GitHub only, and only one GitHub account. Free of Next's
   request APIs so tests can run it against a throwaway database. */
import { account, session, user, verification, type Database } from "@repo/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

export type AuthConfig = {
  db: Database;
  baseURL: string;
  secret: string;
  githubClientId: string;
  githubClientSecret: string;
  /* GitHub's numeric account id. A username can be renamed and then claimed by
     someone else; the number never moves. */
  adminGithubId: string;
};

export function createAuth(config: AuthConfig) {
  return betterAuth({
    baseURL: config.baseURL,
    secret: config.secret,
    database: drizzleAdapter(config.db, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    socialProviders: {
      github: {
        clientId: config.githubClientId,
        clientSecret: config.githubClientSecret,
      },
    },
    account: {
      accountLinking: { enabled: false },
      encryptOAuthTokens: true,
    },
    user: {
      /* runs before a user is created and on every later sign-in */
      validateUserInfo: ({ source }) => {
        const isAdmin =
          source.oauth?.providerId === "github" &&
          String(source.oauth.profile?.id) === config.adminGithubId;
        if (!isAdmin) return { error: "not_the_admin" };
      },
    },
    /* failures that happen before the sign-in knows where to return to */
    onAPIError: { errorURL: `${config.baseURL}/sign-in` },
    telemetry: { enabled: false },
    /* writes cookies set inside server actions; must stay last */
    plugins: [nextCookies()],
  });
}

/* A live session is not enough on its own: the user behind it must still hold
   the admin's GitHub account, so changing the setting shuts old sessions out. */
export async function holdsAdminAccount(
  db: Database,
  userId: string,
  adminGithubId: string,
) {
  const found = await db.query.account.findFirst({
    columns: { id: true },
    where: (table, { and, eq }) =>
      and(
        eq(table.userId, userId),
        eq(table.providerId, "github"),
        eq(table.accountId, adminGithubId),
      ),
  });
  return found !== undefined;
}
