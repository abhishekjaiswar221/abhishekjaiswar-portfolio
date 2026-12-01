import "server-only";
import { cache } from "react";
import { getDb } from "../db";
import { env } from "../env";
import { createAuth } from "./create-auth";

export const getAuth = cache(() =>
  createAuth({
    db: getDb(),
    baseURL: env("BETTER_AUTH_URL"),
    secret: env("BETTER_AUTH_SECRET"),
    githubClientId: env("GITHUB_CLIENT_ID"),
    githubClientSecret: env("GITHUB_CLIENT_SECRET"),
    adminGithubId: env("ADMIN_GITHUB_ID"),
  }),
);
