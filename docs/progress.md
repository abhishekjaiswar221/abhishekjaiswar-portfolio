# Portfolio v2: progress update

As of 2026-12-01

## Summary

Every page in the static Field Notebook design (`design/`) is now ported to `apps/web` (Next 16.3, React 19.2, Tailwind 4): the home page, projects, links, the notes index, the note post and the 404 page. All work is on branch `dev-v2`, one conventional commit per feature. Lint and typecheck pass, and each part was checked in the browser.

`packages/db` holds the schema, two migrations and a seed script, all tested against an in-memory Postgres. The Neon database (Singapore) has the 20 tables and the current content, loaded on 2026-12-01. The site still reads from `src/content`, so edits to the database don't show on the site yet.

The admin app (`apps/admin`) can now edit all the content and read contact messages, but **nobody can sign in yet**: it needs a GitHub OAuth app (see [Admin](#admin)). Its screens have been tested against an in-memory database, not yet with a real sign-in on the live one.

The site is not ready to launch. Much of the content is still placeholder, and **the contact form does not send anything yet**: it checks the fields and shows a thank-you.

`origin/dev-v2` is at `0f52124`. Everything committed after it is local only.

## What's done

Newest first.

| Commit                | Part           | What it does                                                                       |
| --------------------- | -------------- | ---------------------------------------------------------------------------------- |
| `deb9d5d`             | Admin inbox    | Contact messages: read, reply, mark unread, delete                                 |
| `19c02b2`             | Admin settings | Hero, footer and contact, listening, running week, timeline axis                   |
| `985ddc3`             | Admin notes    | Notes written in Markdown with a live preview                                      |
| `65fd7b5`             | Admin editing  | Photos, watching, globe pins, social links, links page                             |
| `65a8e4e`             | Admin editing  | Projects, repos, products, experience, tool stack                                  |
| `bb4ac7f`             | Admin editing  | Services, process steps, testimonials                                              |
| `f33131b`             | Admin sign-in  | GitHub sign-in for one account only, with sign-in tables and flow tests            |
| `8eb9958`             | Tooling fix    | The commit hook leaves migrations and note bodies as written                       |
| `f2b53e2`             | Seed script    | Loads the current content into the database, filling only empty tables             |
| `911101f`             | Database       | Drizzle schema for all content, Neon client, first migration, tests                |
| `0eb325b`             | 404 page       | "This page was torn out", with links back to the site                              |
| `d7c0d32`             | Layout fix     | Every page has the `main` landmark, so the skip link works everywhere              |
| `926138d`             | Notes pages    | `/notes` lists every note; `/notes/[slug]` has the post and a link to the next one |
| `b01a1a2`             | Links page     | Link-in-bio page with the status ticket                                            |
| `1f88162`             | Layout fix     | Smooth scroll resets correctly on page changes                                     |
| `9b553ba`             | Projects page  | Repo list with filters for client work, products and tools                         |
| `e4818dc`             | Hurdle runner  | Mini game in the footer, best distance kept in the browser                         |
| `e7d85f1`             | Command menu   | ⌘K menu with search, and a toast message                                           |
| `0eeb017`             | Contact        | Form with validation, copy email and book-a-call link                              |
| `e55a36f`             | Notes section  | Latest notes on the home page                                                      |
| `e470d56`             | Globe          | WebGL globe with passport-stamp pins, visitor's rough city and live temperatures   |
| `0e966e3`             | Off-screen     | Travel photos, watching list, a running-week chart, the track on repeat            |
| `93f6db3`             | Experience fix | Logos sized from their attributes, which clears a `next/image` warning             |
| `03cefab`             | Stack          | Icon tiles for build and ship tools                                                |
| `7d1af75`             | Images         | Images served as high-quality WebP                                                 |
| `946736a`             | Experience     | Job list that switches to a timeline                                               |
| `e700506`             | Testimonials   | Three quote cards (placeholders)                                                   |
| `eae8427`             | Services       | Service list and four process steps                                                |
| `1f0ac58`             | Products       | Cards for own products, live or archived                                           |
| `2eb3f5a`             | Field entries  | Project cards with screenshot, outcome count-up and status stamp                   |
| `f7bfa0d`             | Hero           | Headline, buttons and the status ticket                                            |
| `e9ded78`             | Motion         | Scroll reveal, text decode and number count-up                                     |
| `2610d62`             | Footer         | X link in place of Instagram                                                       |
| `1856b6e`             | Footer         | Footer with IST clock and links                                                    |
| `6dbc800`             | Nav            | Sticky nav, theme toggle, phone menu                                               |
| `5848088`             | Base           | Field Notebook tokens and base styles                                              |
| `0d11c5f`             | Design         | Static design added to `design/` as the reference                                  |
| `d2a4323`             | Build          | Turborepo with `web` and `admin` apps                                              |
| `99c6b85` / `d8a441d` | Tooling        | husky, lint-staged, commitlint, Prettier                                           |

## How it's built

Content is kept apart from layout, so it can move to the admin database later.

- **Components:** `src/components/<area>/`. Client components only where there is interaction.
- **Styles:** `src/styles/components/<area>.css` in `@layer components`, imported in `globals.css`. Tilts use the `rotate` property so the reveal animation can't reset them.
- **Content:** `src/content/*.ts`, typed. Note bodies are hand-written JSX in `content/note-bodies.tsx`.
- **Motion:** `lib/reveal.ts` drives `data-reveal`, `data-decode` and `data-count`. It respects reduced motion and shows everything if the script fails.
- **Images:** WebP, quality 90 in production. The dev server serves quality 70, because Next adds that value to the allowed list in development.
- **Globe:** cobe is pinned to 2.0.1 because the label projection maths matches that version. The globe loads only near the screen, stops when idle and falls back to a static image without WebGL.

## Database

All content has a table in `packages/db/src/schema`. Values that exist once (hero copy, footer line, contact email, the track on repeat, the running week, the timeline axis) are rows in `settings`. Note bodies are stored as Markdown. The sign-in tables are in `schema/auth.ts`.

| Command                            | What it does                                 |
| ---------------------------------- | -------------------------------------------- |
| `pnpm test`                        | Runs the database, validator and admin tests |
| `pnpm --filter web seed --dry-run` | Loads the content into an in-memory database |
| `pnpm --filter @repo/db generate`  | Writes a migration after a schema change     |
| `pnpm --filter @repo/db migrate`   | Applies migrations to the database in `.env` |
| `pnpm --filter web seed`           | Loads the content into that database         |

The last two need `DATABASE_URL` in `packages/db/.env` (see `.env.example` beside it).

If a command fails to connect with `ENOTFOUND`, check the network's DNS. The home router's DNS (Reliance) refused Neon's database addresses, so this PC uses 1.1.1.1 and 1.0.0.1.

## Admin

Only one GitHub account can get in, matched on its numeric id, which stays the same if the username changes. The check runs before a user is created, on every later sign-in, and again on every page. Each new page, server action or query must start with `requireAdmin()` from `src/lib/auth/dal.ts`.

### What it does

- **Content:** add, edit and delete projects, repos, products, services, process steps, testimonials, experience, tools, notes, photos, watching, globe pins, social links and links page rows. Lists ordered by hand can be rearranged.
- **Notes:** the body is Markdown, with a preview beside it.
- **Settings:** the hero, footer and contact email, the track on repeat, the running week and the timeline axis.
- **Messages:** newest first, with an unread count. Opening one marks it read. The list stays empty until the site's contact form saves to the database.

Each kind of content has one description in `src/lib/content/resources` and one Zod schema in `packages/validators`; the list and form screens are built from those.

Two limits: images are entered as a path or address, with no upload yet, and no form warns before you leave with unsaved changes.

### First-time setup

1. On GitHub, open Settings, Developer settings, OAuth Apps, New OAuth App. Homepage URL: `http://localhost:3001`. Callback URL: `http://localhost:3001/api/auth/callback/github`.
2. Copy the client ID, then generate a client secret.
3. Open `https://api.github.com/users/<username>` and copy the number in the `id` field.
4. Put the three values in `apps/admin/.env.local` as `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ADMIN_GITHUB_ID`. The database address and the cookie secret are already there.
5. Run `pnpm --filter admin dev --port 3001` and open `http://localhost:3001`.

An OAuth app has one callback URL, so the deployed admin needs a second app and its own values. `.env.example` explains every setting.

## Before launch

The two biggest items are the contact form, which loses every message, and the testimonials, which are invented quotes.

- [ ] Make the contact form send (`components/contact/ContactForm.tsx`)
- [ ] Replace the placeholder contact email (`content/site.ts`)
- [ ] Replace the three placeholder testimonials (`content/testimonials.ts`)
- [ ] Replace placeholder projects and screenshots (`content/projects.ts`, `public/img/shot-*.webp`)
- [ ] Replace placeholder repos and the `your-handle` GitHub links (`content/repos.ts`, `content/projects.ts`)
- [ ] Replace placeholder products, jobs and company logos (`content/products.ts`, `content/experience.ts`)
- [ ] Review the service copy (`content/services.ts`)
- [ ] Write the notes: six of seven have no body, and the sample post needs its real picture (`content/notes.ts`, `content/note-bodies.tsx`)
- [ ] Replace travel photos and globe pins; four pins share one placeholder photo (`content/offscreen.ts`, `content/pins.ts`)
- [ ] Update the hero status line, which still says Nov 2026, and confirm the ticket (`content/home.ts`)
- [ ] Add the Spotify playlist and résumé rows to the links page once both exist (`content/links.ts`)

The globe calls two outside services from the visitor's browser, as in the design: ipwho.is for the rough city and Open-Meteo for the weather. A note under the pins tells visitors this, and the result is kept only for the browser tab.

## Next up

In order. Steps 1 and 2 don't depend on the admin sign-in.

### 1. Read the site from the database

- [ ] Check that OpenNext supports Next 16.3, because the answer could change how data is fetched and cached
- [ ] Replace `src/content/*.ts` with database queries
- [ ] Render note bodies from Markdown, with Shiki for code, in place of `content/note-bodies.tsx`
- [ ] Let a new note get a page without a new build (`app/notes/[slug]/page.tsx` sets `dynamicParams = false`)
- [ ] Add a secret `/api/revalidate` route to the site and call it when the admin saves. The admin's `revalidatePath` calls refresh only the admin
- [ ] Make the running chart's scale follow the data. It stops at 9 km (`chartTop` in `components/offscreen/OffScreen.tsx`), but the admin accepts longer runs
- [ ] Stop relying on a label to hide a ticket line. The links page hides the one labelled `this week` (`app/links/page.tsx`), so renaming it in the hero settings would make it appear there

On notes: Cloudflare Workers block `eval`, so MDX stored in the database cannot be evaluated when a page is requested. Bodies are therefore stored as plain Markdown, which can be rendered without `eval`. The one written note needs nothing that Markdown lacks.

### 2. Make the contact form work

- [ ] Save each message to `contact_messages` with a server action, so it shows in the admin inbox
- [ ] Show an error if saving fails, and the thank-you only when it succeeds
- [ ] Add spam protection and a limit on repeat sends
- [ ] Send an email through Resend (needs an account and API key)

### 3. Admin sign-in

- [ ] Create the GitHub OAuth app and fill in the three empty values (see [First-time setup](#first-time-setup))
- [ ] Try every editing screen and the inbox on the live database

### 4. Images and outside services

- [ ] Upload images from the admin to Cloudflare R2, and let the site load them
- [ ] Show live repos from GitHub on the projects page
- [ ] Fill the running week from Strava
- [ ] Set up booking with Cal.com

The track on repeat and the watching list stay hand-edited for now.

### 5. Deploy

- [ ] Deploy to Cloudflare with OpenNext, with the incremental cache in R2 and the tag cache in D1
- [ ] Set up Vercel for previews
- [ ] Create a second GitHub OAuth app for the deployed admin
- [ ] Add Cloudflare Web Analytics

The content under [Before launch](#before-launch) can be replaced at any point. Once the site reads from the database, enter it in the admin instead of editing the files named there.

## Gaps

Found in a review of the code on 2026-12-01. These are in addition to the steps above and the launch list.

### Fix before launch

- [ ] **Link previews:** the design has preview tags on every page and a `design/img/og-card.png` card. The site has titles and descriptions for previews on some pages, but no image and no `metadataBase`. The card has to be converted to WebP, or an exception made to the WebP rule; check that the sites where links get shared accept WebP.
- [ ] **Search:** there is no sitemap or robots file.
- [ ] **Outside images:** the admin accepts an `https://` address for an image, but `apps/web/next.config.ts` allows no outside hosts, so `next/image` would refuse it once the site reads from the database.
- [ ] **Spam:** nothing in the code protects the contact form yet. This matters as soon as it saves messages.

### Project upkeep

- [ ] **Backup:** the commits after `0f52124` exist only on this PC until they are pushed.
- [ ] **Tests for the site:** `apps/web` has none, and there are no browser tests (Playwright was proposed).
- [ ] **Automatic checks:** there is no CI workflow in the repo, so checks run only through the local commit and push hooks.
- [ ] **README:** it leaves out `packages/db`, `packages/validators` and `pnpm test`.
- [ ] **Ports:** an uncommitted edit removes `--port` from both apps' scripts. The README still lists ports 3000 and 3001, and sign-in expects the admin on 3001. Until this is settled, start the admin with `pnpm --filter admin dev --port 3001`.
- [ ] **Format check:** `pnpm format:check` fails on `AGENTS.md`, `CLAUDE.md`, `commitlint.config.mjs` and both apps' `package.json`. These files have Windows line endings on this PC; with those ignored, Prettier would change nothing.

Typecheck, lint and tests passed during the review. The admin run had 110 tests passed and 9 skipped; a test in `content-resources.test.ts` runs only for kinds of content that reject repeated values. The review did not include a browser check or a connection to the live database.
