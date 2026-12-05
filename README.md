# abhishekjaiswar.com

My portfolio site (the "Field Notebook") and the admin app that manages its content. A Turborepo with pnpm workspaces.

- [What's in it](#whats-in-it)
- [First-time setup](#first-time-setup)
- [Running it](#running-it)
- [Settings](#settings)
- [Outside services](#outside-services)
- [Database](#database)
- [Managing content](#managing-content)
- [Checks and commits](#checks-and-commits)
- [Troubleshooting](#troubleshooting)
- [Deployment and what's left](#deployment-and-whats-left)

## What's in it

```
apps/
  web/                 public site, Next.js 16 + Tailwind 4 (port 3000)
    scripts/           seed script and its placeholder content
    public/img/        the site's own images
    public/seed/       placeholder pictures used by the seed
  admin/               content manager, Next.js 16 + shadcn/ui (port 3001)
packages/
  db/                  Drizzle schema, migrations, Neon client
  validators/          Zod schemas shared by the apps
  storage/             uploads to Cloudflare R2
  typescript-config/   shared tsconfig presets
  eslint-config/       shared ESLint flat config
design/                the static design the site was ported from
docs/
  progress.md          dated record of the work, with open tasks
  apps-script/         script that emails contact form enquiries
```

| Part      | Uses                                          |
| --------- | --------------------------------------------- |
| Database  | Neon Postgres with Drizzle                    |
| Sign-in   | Better Auth with GitHub, one account          |
| Files     | Cloudflare R2                                 |
| Live data | GitHub (activity and repos)                   |
| Email     | Google Apps Script (optional)                 |
| Hosting   | Cloudflare through OpenNext, not deployed yet |

## First-time setup

You need Node 20.9 or newer, pnpm 10, a [Neon](https://neon.tech) database and a GitHub account.

1. Install, which also sets up the git hooks:

   ```sh
   pnpm install
   ```

2. Copy the three example files:

   ```sh
   cp packages/db/.env.example packages/db/.env
   cp apps/web/.env.example apps/web/.env.local
   cp apps/admin/.env.example apps/admin/.env.local
   ```

3. Put the Neon connection string in all three as `DATABASE_URL`.

4. Make two secrets, one for `REVALIDATE_SECRET` (the same value in both apps) and one for the admin's `BETTER_AUTH_SECRET`. Run this once for each:

   ```sh
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

5. Create the tables:

   ```sh
   pnpm --filter @repo/db migrate
   ```

6. Optional: fill the empty tables with placeholder content, to see every section.

   ```sh
   pnpm --filter web seed
   ```

7. Set up [admin sign-in](#admin-sign-in), then [run the apps](#running-it). R2, the GitHub token and email can follow later.

## Running it

Run each app in its own terminal, from the repo root:

```sh
pnpm --filter web dev --port 3000     # the site: http://localhost:3000
pnpm --filter admin dev --port 3001   # the admin: http://localhost:3001
```

Restart an app after changing its `.env.local`.

| Command                               | What it does                   |
| ------------------------------------- | ------------------------------ |
| `pnpm dev`                            | runs web and admin together    |
| `pnpm build`                          | builds both apps               |
| `pnpm --filter web build`             | builds one app                 |
| `pnpm --filter web start --port 3000` | serves the built site          |
| `pnpm test`                           | tests in every package         |
| `pnpm lint`                           | ESLint in every package        |
| `pnpm typecheck`                      | route types and `tsc --noEmit` |
| `pnpm format` / `pnpm format:check`   | Prettier                       |

Building the site reads the database, so it needs `DATABASE_URL`.

## Settings

Never commit `.env` or `.env.local`. Each `.env.example` explains its settings.

### `apps/web/.env.local`

| Setting                | Needed           | Used for                                        |
| ---------------------- | ---------------- | ----------------------------------------------- |
| `DATABASE_URL`         | yes              | reading content, also during a build            |
| `REVALIDATE_SECRET`    | for live updates | accepting the admin's rebuild requests          |
| `SITE_URL`             | once deployed    | share previews, sitemap, robots file            |
| `R2_ACCOUNT_ID`        | for uploads      | showing uploaded images and music               |
| `R2_ACCESS_KEY_ID`     | for uploads      | a token that can only read                      |
| `R2_SECRET_ACCESS_KEY` | for uploads      |                                                 |
| `R2_BUCKET`            | for uploads      |                                                 |
| `GITHUB_TOKEN`         | for GitHub data  | activity section and repo list, also in a build |
| `CONTACT_EMAIL_URL`    | no               | the Apps Script web app                         |
| `CONTACT_EMAIL_SECRET` | no               | the secret that script checks                   |

### `apps/admin/.env.local`

| Setting                 | Needed           | Used for                                          |
| ----------------------- | ---------------- | ------------------------------------------------- |
| `DATABASE_URL`          | yes              | content and sign-in sessions                      |
| `BETTER_AUTH_URL`       | yes              | where the admin runs                              |
| `BETTER_AUTH_SECRET`    | yes              | signing session cookies                           |
| `GITHUB_CLIENT_ID`      | yes              | the GitHub OAuth app                              |
| `GITHUB_CLIENT_SECRET`  | yes              |                                                   |
| `ADMIN_GITHUB_ID`       | yes              | the only account allowed in                       |
| `R2_*` (four, as above) | for uploads      | a token that can read and write                   |
| `SITE_URL`              | for live updates | the site to tell, locally `http://localhost:3000` |
| `REVALIDATE_SECRET`     | for live updates | the same value as the web app's                   |

### `packages/db/.env`

`DATABASE_URL`, used by the migrate, studio and seed commands.

## Outside services

### Admin sign-in

1. On GitHub: Settings, Developer settings, OAuth Apps, New OAuth App. Homepage URL `http://localhost:3001`, callback URL `http://localhost:3001/api/auth/callback/github`.
2. Copy the client ID and generate a client secret.
3. Open `https://api.github.com/users/<username>` and copy the number in `id`.
4. Put the three values in `apps/admin/.env.local` as `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ADMIN_GITHUB_ID`.

An OAuth app has one callback URL, so a deployed admin needs a second app. Keep two-factor sign-in on for the GitHub account.

### Cloudflare R2 (uploads)

1. Create a bucket.
2. Make two API tokens limited to that bucket: **Object Read & Write** for the admin, **Object Read only** for the site.
3. Put the account ID, keys and bucket name in each app's `.env.local`.

The bucket needs no public address: both apps serve files at `/media/<name>`.

### GitHub token (activity and repos)

1. Make a [fine-grained token](https://github.com/settings/personal-access-tokens) with repository access **Public repositories** and no extra permissions.
2. Put it in `apps/web/.env.local` as `GITHUB_TOKEN` and restart the site.

Without it, or once it expires, the activity section is left out and the projects page shows only the admin's entries. Renew it before it expires. GitHub's answer is kept for six hours.

### Enquiry email (optional)

Every enquiry is saved and shows in the admin's Messages. To also get it by email, follow the steps at the top of [docs/apps-script/contact-email.gs](docs/apps-script/contact-email.gs).

## Database

| Command                            | What it does                                |
| ---------------------------------- | ------------------------------------------- |
| `pnpm --filter @repo/db migrate`   | applies migrations                          |
| `pnpm --filter @repo/db generate`  | writes a migration after a schema change    |
| `pnpm --filter @repo/db studio`    | browses the data                            |
| `pnpm --filter web seed`           | fills empty tables with placeholder content |
| `pnpm --filter web seed --dry-run` | tries the seed on a throwaway in-memory one |

**Changing the schema:** edit `packages/db/src/schema`, run `generate`, check the new file in `packages/db/migrations`, then run `migrate`.

**Moving to a new database:** put its connection string in the three env files, run `migrate`, then either seed it or add content in the admin, and restart the apps. Content, messages and sign-in sessions don't move across by themselves.

**The seed** never overwrites: a table that already has rows is skipped. Editing the files in `apps/web/scripts` changes nothing in a database that already has content.

**An empty database** still gives a working site. Empty sections are left out, with or without tables.

## Managing content

Sign in to the admin. Ctrl+S saves, Ctrl+K jumps to a screen.

| Admin screen                 | Shows on the site                                                         |
| ---------------------------- | ------------------------------------------------------------------------- |
| Projects, Products, Services | their home page sections                                                  |
| Process, Testimonials        | under services, and the quotes                                            |
| Experience, Tool stack       | work history and the icon tiles                                           |
| Repos                        | the projects page, beside the GitHub repos                                |
| Notes                        | `/notes`, written in Markdown                                             |
| Photos, Watching, Globe pins | the off-screen section and the globe                                      |
| Social links, Links page     | footer, contact and `/links`                                              |
| Messages                     | enquiries from the contact form                                           |
| Settings                     | hero, footer, profile picture, sections, music, running, timeline, GitHub |
| Unused files                 | nothing; clears old uploads from storage                                  |

**Order.** Drag a row by its handle in any list you order by hand.

**Hiding.** The switch in each list's **Visibility** column shows or hides an entry. A hidden entry stays in the admin and leaves the website. Notes use draft and published instead. A hidden entry under Repos no longer stands in for the GitHub repo of the same name, so that repo shows again; to hide a GitHub repo, use Settings, GitHub.

**Sections.** Settings, Sections hides the off-screen section, the running chart, the listening card or the globe and keeps their content. Hiding the listening card also drops the now playing line from the tickets.

**Images and music.** Uploads are available for project screenshots, company logos, photos, globe pin photos, pictures in notes, the profile picture under Settings, Profile picture (which also shows in the admin and becomes both apps' icons, round in the tab), and the track under Settings, Listening. Pictures become WebP (up to 5 MB); music is an MP3 (up to 15 MB). A logo's width and height are set by hand.

**Old uploads.** Replacing or deleting something leaves its file in the bucket. Unused files, under Settings, lists the uploads that nothing in the database refers to, and deletes the ones you tick. Uploads from the last day are left out. Deleting can't be undone, and “unused” is judged by the database this admin is connected to: don't delete from here if another database shares the bucket. If the admin said the site is behind, save any entry first, so no page still shows an old file.

**GitHub.** Settings, GitHub shows or hides the activity section and each block, turns the repo list off, and leaves named repos out. The Repos screen also lists every public repo with a switch that does the same. The site and that list read GitHub every six hours; **Refresh from GitHub** on the same screen reads it at once for both. Give a repo the topic `client`, `product` or `tool` on GitHub to file it under that filter.

**Search and AI.** Once `SITE_URL` is set, the site adds canonical addresses and structured data, and serves `/sitemap.xml` and `/llms.txt`, all written from the same content. After deploying, check a page with Google's [Rich Results Test](https://search.google.com/test/rich-results) and submit the sitemap in Search Console.

**How changes reach the site.** After a save, the admin asks the site to rebuild, and each page is rebuilt on its next visit. The home and projects pages also refresh hourly. After seeding or editing the database directly, save any entry in the admin to refresh the site.

## Checks and commits

- Commits follow [Conventional Commits](https://www.conventionalcommits.org), such as `feat(web): add a section`.
- Git hooks: lint-staged runs ESLint and Prettier before a commit, commitlint checks the message, and the typecheck runs before a push.
- The hooks don't run lint on the whole repo or the tests. Before pushing, run `pnpm lint` and `pnpm test`.

## Troubleshooting

| Problem                                  | What to do                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------- |
| `ENOTFOUND` when reaching the database   | The network's DNS may refuse Neon's addresses. Try `1.1.1.1` and `1.0.0.1`. |
| "The database has no tables yet"         | `pnpm --filter @repo/db migrate`                                            |
| `column "active" does not exist`         | The database is behind the code: `pnpm --filter @repo/db migrate`           |
| `<NAME> is not set`                      | Add it to that app's env file and restart.                                  |
| Admin says the site is behind            | Check the site is running and both apps share `REVALIDATE_SECRET`.          |
| Uploaded pictures don't show on the site | Check the web app's four `R2_` settings and restart.                        |
| GitHub section is missing                | Check `GITHUB_TOKEN`, and Settings, GitHub. The server log says why.        |
| "This page didn't load"                  | The site couldn't reach the database. The server log says why.              |
| Port already in use                      | Another app has it. Pass a different `--port`.                              |

## Deployment and what's left

Nothing is deployed yet. Both apps are set up for Cloudflare Workers through OpenNext, on a free `workers.dev` address; see [docs/deploy.md](docs/deploy.md). Vercel is for previews. Also still to build: the running week from Strava, booking with Cal.com, browser tests and a CI workflow.

Open tasks and the launch checklist are in [docs/progress.md](docs/progress.md).
