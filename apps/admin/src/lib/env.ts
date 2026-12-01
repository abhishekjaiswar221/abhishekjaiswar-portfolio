/* Read when first needed, not at import, so a build needs no secrets. */
import "server-only";

type Name =
  | "DATABASE_URL"
  | "BETTER_AUTH_URL"
  | "BETTER_AUTH_SECRET"
  | "GITHUB_CLIENT_ID"
  | "GITHUB_CLIENT_SECRET"
  | "ADMIN_GITHUB_ID";

export function env(name: Name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set. See apps/admin/.env.example.`);
  }
  return value;
}
