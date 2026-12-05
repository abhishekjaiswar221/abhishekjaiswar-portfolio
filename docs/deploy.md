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
- Smart App Control blocks Cloudflare's local runtime, `workerd.exe`, on this PC. The build works; preview does not, and deploying is expected to need that runtime too. Preview and deploy run on GitHub Actions instead.

## GitHub Actions

[The workflow](../.github/workflows/cloudflare.yml) checks every push to `dev-v2` and every pull request, builds both apps, and tries the built site in the local runtime with [scripts/smoke-site.mjs](../scripts/smoke-site.mjs). A push to the `release` branch also deploys both apps.

Add these on GitHub under the repository's Settings, Secrets and variables, Actions.

| Name                                                                     | Kind     | Needed for                                 |
| ------------------------------------------------------------------------ | -------- | ------------------------------------------ |
| `DATABASE_URL`                                                           | secret   | building the site                          |
| `SITE_GITHUB_TOKEN`                                                      | secret   | the GitHub data, as `GITHUB_TOKEN`         |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | secret   | trying uploaded pictures (read-only token) |
| `REVALIDATE_SECRET`                                                      | secret   | trying the rebuild request                 |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`                          | secret   | deploying                                  |
| `SITE_URL`                                                               | variable | the site's public address, in the build    |

Make the API token from the "Edit Cloudflare Workers" template, and add permission to edit D1.

## One-time setup

These commands only call Cloudflare's API, so they should work on this PC too.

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
