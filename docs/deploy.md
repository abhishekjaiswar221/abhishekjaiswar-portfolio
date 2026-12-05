# Deploying to Cloudflare

Both apps run on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare). Nothing is deployed yet.

| App   | Worker                  | Uses                                                              |
| ----- | ----------------------- | ----------------------------------------------------------------- |
| web   | `abhishekjaiswar`       | R2 for built pages, D1 for rebuild requests, a queue, image sizes |
| admin | `abhishekjaiswar-admin` | static files only                                                 |

## Commands

Run from `apps/web` or `apps/admin`.

| Command           | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `pnpm cf:build`   | builds the app into `.open-next`                |
| `pnpm cf:preview` | builds, then runs it in the local runtime       |
| `pnpm cf:deploy`  | builds, then deploys to your Cloudflare account |

All three go through [scripts/cloudflare.mjs](../scripts/cloudflare.mjs), which empties the copy of the `.env` files that OpenNext would otherwise upload inside the Worker.

## Building on Windows

- Developer Mode must be on, so the build can create links.
- [scripts/windows-links.cjs](../scripts/windows-links.cjs) makes those links as folder links.
- Smart App Control blocks Cloudflare's local runtime, `workerd.exe`, on this PC. The build works; preview does not, and deploying is expected to need that runtime too. Preview and deploy from Linux.

## One-time setup

1. Create the storage for the site, from `apps/web`:

   ```sh
   pnpm exec wrangler login
   pnpm exec wrangler r2 bucket create portfolio-next-cache
   pnpm exec wrangler d1 create portfolio-tag-cache
   ```

2. Put the printed database ID in `apps/web/wrangler.jsonc` in place of the zeros.
3. Create a second GitHub OAuth app for the deployed admin. Its callback URL is `https://abhishekjaiswar-admin.<subdomain>.workers.dev/api/auth/callback/github`.

## Settings

The build reads the database, so it needs `DATABASE_URL`, `GITHUB_TOKEN` and `SITE_URL`, the last being the public address of the site.

The running Workers read only the settings made on Cloudflare, each with `pnpm exec wrangler secret put <NAME>` from the app's folder.

| App   | Settings                                                                                                                                                                         |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| web   | `DATABASE_URL`, `REVALIDATE_SECRET`, `SITE_URL`, `GITHUB_TOKEN`, the four `R2_` settings, and the two `CONTACT_EMAIL_` settings if used                                          |
| admin | `DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ADMIN_GITHUB_ID`, `SITE_URL`, `REVALIDATE_SECRET`, the four `R2_` settings |

Make new values for `REVALIDATE_SECRET` (the same in both) and `BETTER_AUTH_SECRET`.

## After the first deploy

The checklist is under [Deploying](progress.md#deploying) in the progress report.
