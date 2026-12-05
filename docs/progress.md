# Portfolio v2: progress report

As of 2026-12-06

- [Where it stands](#where-it-stands)
- [Waiting on you](#waiting-on-you)
- [Left to build](#left-to-build)
- [Done](#done)
- [Not yet proven](#not-yet-proven)
- [Deploying](#deploying)
- Reference: [commits](#commit-history), [how it's built](#how-its-built), [database](#database), [admin](#admin)

## Where it stands

The site and the admin are built and work on this PC against the live Neon database, GitHub and R2. **Nothing is deployed, and much of the content is still placeholder.** The Cloudflare setup is written and both apps build for it. Those two things stand between here and launch.

| Area                         | State                             |
| ---------------------------- | --------------------------------- |
| Public site (`apps/web`)     | Built                             |
| Admin (`apps/admin`)         | Built                             |
| Database, uploads, GitHub    | Working on this PC                |
| Search and AI visibility     | Built; takes effect once deployed |
| Real content                 | **Waiting on you**                |
| Enquiry email                | Code ready, **waiting on you**    |
| Deployment                   | Set up, **waiting on you**        |
| Strava running week, Cal.com | Not started                       |
| Browser tests, CI            | CI running; no browser tests      |

All work is on `dev-v2`, pushed to GitHub up to `1ffe4dd` on 2026-12-06.

## Waiting on you

### 1. Replace placeholder content (in the admin)

Counted in the live database on 2026-12-05.

- [ ] **Contact email** (Footer and contact): still `hello@abhishekjaiswar.dev`. With no domain of your own it probably receives nothing, and “Book a 30-min call” goes there too
- [ ] **Testimonials:** the 3 invented ones were hidden on 2026-12-05, so the section is left out. Add real ones, then delete the invented ones
- [ ] **Projects:** 3 of 4 still use a seed picture, and there are sample `example.com` and `your-handle` links
- [ ] **Repos:** 11 hand-added entries, many of them samples (8 rows with `your-handle`, 6 with `example.com`). `the-shopping-booth` shows in place of your real repo of that name; hide or delete the sample
- [ ] **Experience:** all 4 jobs use a seed logo, and 3 mention “Placeholder”
- [ ] **Products:** “Placeholder Kit” is a sample; check the other three
- [ ] **Notes:** 7 are published and 1 has a body. Write the other six or unpublish them, and replace the sample picture in the written one
- [ ] **Photos and globe pins:** all 4 photos and all 8 pins use seed pictures
- [ ] **Status line** (Hero): still says “nov 2026”
- [ ] **Profile picture** (Settings): upload one, which also shows in the admin and becomes both apps' icons, or keep your initials. A picture uploaded before 2026-12-06 needs uploading again for the round tab icon
- [ ] **Read through** the services, process steps, watching list and running week
- [ ] **Links page:** add the Spotify playlist and résumé rows once both exist
- [ ] **Messages:** delete the “Test enquiry”

### 2. Set up and check

- [ ] Set up the enquiry email, using the steps at the top of [apps-script/contact-email.gs](apps-script/contact-email.gs). Both `CONTACT_EMAIL` settings are empty
- [ ] Confirm these are your profiles, since search engines are told they are: `github.com/abhishekjaiswar221`, `linkedin.com/in/abhishekjai221`, `x.com/abhishekjai221`
- [ ] Under Repos, From GitHub, switch off practice repos, and try **Refresh from GitHub**
- [ ] On GitHub, give repos the topic `client`, `product` or `tool` so the filters fill. The links page's Quick Quote row points at the products filter
- [ ] Press play on your uploaded track on the site
- [ ] Open Settings, Unused files, and delete one file you don't need, to prove your R2 token can delete
- [ ] Use each editing screen and the inbox once
- [ ] Check the GitHub Actions run for the 2026-12-06 push
- [ ] Renew the GitHub token before it expires

### 3. Decide

- [ ] **Deploy:** add the repository secrets and create the Cloudflare storage, see [deploy.md](deploy.md)
- [ ] **Strava and Cal.com:** each needs an account of yours, and for Strava an API app

## Left to build

These are mine to do once you ask.

| Item                                                  | Priority      |
| ----------------------------------------------------- | ------------- |
| First Cloudflare deploy, and fixing what it turns up  | Next          |
| Running week from Strava                              | Planned       |
| Booking with Cal.com                                  | Planned       |
| Browser tests                                         | Before launch |
| A share picture for each note                         | Nice to have  |
| RSS feed for notes                                    | Nice to have  |
| Web app manifest, browser colour for dark mode        | Nice to have  |
| Privacy page for the contact form and the globe       | Nice to have  |
| Fix the files failing `pnpm format:check`             | Upkeep        |
| Optimise images given as outside `https://` addresses | Upkeep        |
| Newer versions of the GitHub Actions (Node 20 ones)   | Upkeep        |

## Done

| Area              | What's in place                                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Pages             | Home, projects, links, notes index, note post and 404, ported from the static design                                              |
| Home sections     | Hero, projects, own products, GitHub activity, services, testimonials, experience, tool stack, off-screen, globe, notes, contact  |
| Extras            | ⌘K menu, light and dark theme, music player, hurdle runner with a 5000 m finish                                                   |
| Data              | Neon Postgres with Drizzle; every page reads from it, and the admin tells the site to rebuild                                     |
| Empty states      | An empty or new database gives a working site; a failed load shows a retry screen                                                 |
| Contact           | Messages saved to the inbox, spam limits, drafts kept in the tab, email copy coded                                                |
| GitHub            | Activity section and repo list; every public repo listed in the admin with a show switch; read every six hours or on demand       |
| Profile picture   | Shown on the links page and in the admin sidebar; both apps' tab icons are cut from it in a circle. Or show initials              |
| Cloudflare        | OpenNext setup for both apps, and a GitHub Actions workflow that checks, builds and deploys                                       |
| Admin             | GitHub sign-in for one account, all content editable, settings, inbox, search, Ctrl+S, Ctrl+K, unused-file cleanup, own dropdowns |
| Uploads           | Pictures and music to R2. A project screenshot and a track uploaded from the admin load on the local site                         |
| Search and AI     | Page titles and descriptions, canonical addresses, structured data, `/llms.txt`, sitemap, robots file, share picture              |
| Safety and polish | Security headers, own icon for both apps, hand cursor on admin controls, show and hide switches, drag to reorder                  |
| Docs and upkeep   | README with setup and operations, seed script, tests, commit and push hooks                                                       |

On 2026-12-06, typecheck, lint, tests (39 validator, 6 database, 22 storage, 68 web, 164 admin with 9 skipped) and the admin's build passed on this PC. The [first GitHub Actions run](https://github.com/abhishekjaiswar221/abhishekjaiswar-portfolio/actions/runs/47541767851), on `f7246b6`, passed the checks and built the admin; it skipped the site's build for lack of secrets.

## Not yet proven

- Either app running in Cloudflare's runtime: pages, the six-hourly rebuild, security headers, uploaded images
- Uploading a profile picture to R2 from the signed-in admin, and the icon on a phone's home screen
- The round tab icon and the picture in the admin sidebar, in a browser
- The public site reading GitHub again after **Refresh from GitHub**
- The enquiry email script in a real Google account
- Deleting from the real R2 bucket
- Structured data in Google's Rich Results Test, and the WebP share picture on social sites (both need the deployed site)
- Every signed-in admin screen on the live content; several were checked only in a copy with a throwaway database

## Deploying

The site starts on a free `workers.dev` address with no domain of its own. Setup steps are in [deploy.md](deploy.md). On 2026-12-05 the site's Worker measured 1.7 MiB compressed and the admin's 2.7 MiB. Smart App Control blocks Cloudflare's runtime on this PC, so preview and deploy run on GitHub Actions.

- [x] Set up OpenNext, with the page cache in R2, the tag cache in D1 and a queue for timed rebuilds
- [x] Run the checks and the admin's build on GitHub Actions
- [ ] Add the repository secrets, then see the run build the site and try it
- [ ] Create the R2 bucket and D1 database, then push to `release`
- [ ] Set the [settings](#settings-the-apps-need) on both deployed apps, with a new `REVALIDATE_SECRET`. The web build needs `DATABASE_URL` and `GITHUB_TOKEN`, and `SITE_URL` must be the public address
- [ ] Create a second GitHub OAuth app for the deployed admin
- [ ] Check that an admin change reaches the site, that a new note gets a page, and that the headers are sent
- [ ] Check the Worker's size against the plan's limit (noted on 2026-12-01 as 3 MiB compressed on Free, 10 MiB on Paid)
- [ ] Submit the sitemap in Google Search Console and Bing Webmaster Tools, run the Rich Results Test, and add Cloudflare Web Analytics
- [ ] Paste a link into the places you share it and check the preview picture
- [ ] Link to the site from GitHub, LinkedIn and X
- [ ] Set up Vercel for previews

Cloudflare [recommends vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) over OpenNext for new Next.js apps, but it was still in beta when checked. The plan stays with OpenNext; run `npx vinext check` before deploying to compare. On 2026-12-01 `@opennextjs/cloudflare` 1.20.19 asked for Next `>=15.5.29 <16` or `>=16.4.5`, so both apps use 16.4.6.

## Commit history

Main features, newest first. `git log` has every commit.

| Commit                | Part             | What it does                                                                       |
| --------------------- | ---------------- | ---------------------------------------------------------------------------------- |
| `cbf84ba`             | Admin sidebar    | The profile picture in place of the aj mark                                        |
| `2668b35`             | Round icons      | The tab icon cut to a circle, in both apps                                         |
| `a3e6f18`             | Dev ports        | The site on 3000, the admin on 3001                                                |
| `daed5af`             | GitHub refresh   | GitHub is read every six hours, with a button to refresh at once                   |
| `5256f23`             | GitHub repos     | Every public repo listed under Repos, each with a show switch                      |
| `150ff99`             | Icons            | The site's icons are made from the profile picture                                 |
| `59419f0`             | Admin dropdowns  | Dropdowns drawn in the admin's own style                                           |
| `eb1e04c`             | Profile picture  | Upload one for the links page, or show initials                                    |
| `f7246b6`             | CI               | GitHub Actions checks, builds and deploys to Cloudflare                            |
| `1fdb04c`             | Cloudflare       | Both apps set up for Cloudflare Workers                                            |
| `f8507e1`             | Sections         | Hide the off-screen section, running chart, listening card or globe                |
| `bb51dca`             | On and off       | Switch entries on and off the site                                                 |
| `5c5eef2`             | Admin settings   | Settings pages stacked like the list pages                                         |
| `9dfb164`             | Admin lists      | Lists are put in order by dragging                                                 |
| `7e831ab`             | Search and AI    | Canonical addresses, structured data, llms.txt, sitemap dates, security headers    |
| `943751f`             | Icons            | The aj icon for both apps                                                          |
| `0e30de6`             | Hurdle runner    | A 400 m finish line, after fixing the jump and the speed                           |
| `c53c9cd`             | Admin cursors    | The hand cursor on everything that can be pressed                                  |
| `36e13b6`             | Unused files     | Lists and deletes uploads nothing uses                                             |
| `201837f`             | README           | Setup and operations guide                                                         |
| `0955f6d`             | Empty states     | Empty sections left out; an empty database still works                             |
| `9c803f0`             | Music            | The track on repeat plays from an MP3 kept in R2                                   |
| `8eef114`             | Admin frame      | Top bar with account menu, Ctrl+K jump box, full-width screens                     |
| `f6bedda`             | Admin lists fix  | Opening an entry leaves the table on screen                                        |
| `c3c7eea`             | Image upload     | Pictures are made WebP in the browser, kept in R2 and served at `/media/`          |
| `f824588`             | Contact drafts   | A half-written message survives a refresh or a visit to another page               |
| `233308d`             | Share and search | Preview image on shared links, a sitemap and a robots file                         |
| `f83abd0`             | Admin saving     | Ctrl+S saves, a pop-up confirms, and closing with unsaved changes warns            |
| `62d82bb`             | Admin search     | A search box above each table and an unread filter in Messages                     |
| `8f74be0`             | Theme button     | The site's new theme spreads out from the button                                   |
| `72681f4`             | Admin theme      | Light and dark mode with Magic UI's animated button                                |
| `2a4f80a`             | Admin lists      | Lists are tables, and an entry opens in a sidebar over them                        |
| `a987ee3`             | Contact form     | Messages are saved for the admin inbox, with spam limits and a clear error         |
| `4a452ab`             | Enquiry email    | Each new enquiry can be emailed through a Google Apps Script                       |
| `01dfcaf`             | Next.js          | Upgraded to 16.4.6, which the Cloudflare adapter supports                          |
| `81cd0b1`             | Revalidation     | The admin calls the site's `/api/revalidate` after a change                        |
| `521cfbe`             | Ticket fix       | A "home only" flag keeps a ticket line off the links page                          |
| `f793fa2`             | Chart fix        | The running chart scales to the week's longest run                                 |
| `684937b`             | Notes            | Note bodies render from Markdown, with code coloured by Shiki                      |
| `f75a634`             | Site data        | Every page reads its content from the database                                     |
| `deb9d5d`             | Admin inbox      | Contact messages: read, reply, mark unread, delete                                 |
| `19c02b2`             | Admin settings   | Hero, footer and contact, listening, running week, timeline axis                   |
| `985ddc3`             | Admin notes      | Notes written in Markdown with a live preview                                      |
| `65fd7b5`             | Admin editing    | Photos, watching, globe pins, social links, links page                             |
| `65a8e4e`             | Admin editing    | Projects, repos, products, experience, tool stack                                  |
| `bb4ac7f`             | Admin editing    | Services, process steps, testimonials                                              |
| `f33131b`             | Admin sign-in    | GitHub sign-in for one account only, with sign-in tables and flow tests            |
| `8eb9958`             | Tooling fix      | The commit hook leaves migrations and note bodies as written                       |
| `f2b53e2`             | Seed script      | Loads the current content into the database, filling only empty tables             |
| `911101f`             | Database         | Drizzle schema for all content, Neon client, first migration, tests                |
| `0eb325b`             | 404 page         | "This page was torn out", with links back to the site                              |
| `d7c0d32`             | Layout fix       | Every page has the `main` landmark, so the skip link works everywhere              |
| `926138d`             | Notes pages      | `/notes` lists every note; `/notes/[slug]` has the post and a link to the next one |
| `b01a1a2`             | Links page       | Link-in-bio page with the status ticket                                            |
| `1f88162`             | Layout fix       | Smooth scroll resets correctly on page changes                                     |
| `9b553ba`             | Projects page    | Repo list with filters for client work, products and tools                         |
| `e4818dc`             | Hurdle runner    | Mini game in the footer, best distance kept in the browser                         |
| `e7d85f1`             | Command menu     | ⌘K menu with search, and a toast message                                           |
| `0eeb017`             | Contact          | Form with validation, copy email and book-a-call link                              |
| `e55a36f`             | Notes section    | Latest notes on the home page                                                      |
| `e470d56`             | Globe            | WebGL globe with passport-stamp pins, visitor's rough city and live temperatures   |
| `0e966e3`             | Off-screen       | Travel photos, watching list, a running-week chart, the track on repeat            |
| `93f6db3`             | Experience fix   | Logos sized from their attributes, which clears a `next/image` warning             |
| `03cefab`             | Stack            | Icon tiles for build and ship tools                                                |
| `7d1af75`             | Images           | Images served as high-quality WebP                                                 |
| `946736a`             | Experience       | Job list that switches to a timeline                                               |
| `e700506`             | Testimonials     | Three quote cards (placeholders)                                                   |
| `eae8427`             | Services         | Service list and four process steps                                                |
| `1f0ac58`             | Products         | Cards for own products, live or archived                                           |
| `2eb3f5a`             | Field entries    | Project cards with screenshot, outcome count-up and status stamp                   |
| `f7bfa0d`             | Hero             | Headline, buttons and the status ticket                                            |
| `e9ded78`             | Motion           | Scroll reveal, text decode and number count-up                                     |
| `2610d62`             | Footer           | X link in place of Instagram                                                       |
| `1856b6e`             | Footer           | Footer with IST clock and links                                                    |
| `6dbc800`             | Nav              | Sticky nav, theme toggle, phone menu                                               |
| `5848088`             | Base             | Field Notebook tokens and base styles                                              |
| `0d11c5f`             | Design           | Static design added to `design/` as the reference                                  |
| `d2a4323`             | Build            | Turborepo with `web` and `admin` apps                                              |
| `99c6b85` / `d8a441d` | Tooling          | husky, lint-staged, commitlint, Prettier                                           |

## How it's built

Content lives in the database, apart from the layout.

- **Components:** `src/components/<area>/`. Client components only where there is interaction.
- **Styles:** `src/styles/components/<area>.css` in `@layer components`, imported in `globals.css`. Tilts use the `rotate` property so the reveal animation can't reset them.
- **Content:** read through `src/lib/data`, which is server only. Server components fetch what they show and pass it to client components as props.
- **Note bodies:** `components/notes/NoteBody.tsx` renders Markdown on the server. Raw HTML in it is ignored. Code is coloured for the languages listed in `lib/highlight.ts`. A fence can name its file, as in ` ```ts scope.ts `.
- **Seed content:** `apps/web/scripts/content` and `scripts/notes`, used only to fill an empty database.
- **Share and search:** `lib/site-url.ts` and `lib/share-image.ts` feed the preview tags, `app/sitemap.ts` and `app/robots.ts`. The sitemap lists only notes that are written.
- **Contact form:** what a visitor types is kept in the tab by `lib/contact-draft.ts` until it is sent. The server action in `lib/contact-action.ts` checks the fields, saves with `lib/enquiries.ts`, then emails with `lib/enquiry-email.ts` after replying to the visitor.
- **Motion:** `lib/reveal.ts` drives `data-reveal`, `data-decode` and `data-count`. It respects reduced motion and shows everything if the script fails.
- **Uploads:** `packages/storage` talks to R2. Both apps serve `/media/<name>` from the bucket, the admin only to its signed-in user, apart from the profile icons.
- **Images:** WebP, quality 90 in production. The dev server serves quality 70, because Next adds that value to the allowed list in development.
- **Globe:** cobe is pinned to 2.0.1 because the label projection maths matches that version. The globe loads only near the screen, stops when idle and falls back to a static image without WebGL.

## Database

All content has a table in `packages/db/src/schema`. Values that exist once (hero copy, footer line, contact email, the track on repeat, the running week, the timeline axis, the GitHub options, the section switches, the profile picture) are rows in `settings`, as is the admin's stored copy of GitHub's repo list. Note bodies are stored as Markdown. The sign-in tables are in `schema/auth.ts`.

| Command                            | What it does                                 |
| ---------------------------------- | -------------------------------------------- |
| `pnpm test`                        | Runs the tests in every package              |
| `pnpm --filter web seed --dry-run` | Loads the content into an in-memory database |
| `pnpm --filter @repo/db generate`  | Writes a migration after a schema change     |
| `pnpm --filter @repo/db migrate`   | Applies migrations to the database in `.env` |
| `pnpm --filter web seed`           | Loads the content into that database         |

The last two need `DATABASE_URL` in `packages/db/.env` (see `.env.example` beside it).

If a command fails to connect with `ENOTFOUND`, check the network's DNS. The home router's DNS (Reliance) refused Neon's database addresses, so this PC uses 1.1.1.1 and 1.0.0.1.

### Settings the apps need

| Where                   | Setting                | Used for                                          |
| ----------------------- | ---------------------- | ------------------------------------------------- |
| `apps/web/.env.local`   | `DATABASE_URL`         | Reading content, **also during a build**          |
| `apps/web/.env.local`   | `REVALIDATE_SECRET`    | Accepting the admin's rebuild requests            |
| `apps/web/.env.local`   | `CONTACT_EMAIL_URL`    | The Apps Script web app, optional                 |
| `apps/web/.env.local`   | `CONTACT_EMAIL_SECRET` | The secret that script checks                     |
| `apps/web/.env.local`   | `SITE_URL`             | The public address, set once deployed             |
| `apps/web/.env.local`   | `GITHUB_TOKEN`         | GitHub activity and repos, also in a build        |
| `apps/web/.env.local`   | `R2_*` (four settings) | Serving uploaded images, a read-only token        |
| `apps/admin/.env.local` | `R2_*` (four settings) | Uploading images                                  |
| `apps/admin/.env.local` | `SITE_URL`             | The site to tell, locally port 3000               |
| `apps/admin/.env.local` | `REVALIDATE_SECRET`    | The same value as the web app's                   |
| `apps/admin/.env.local` | `GITHUB_TOKEN`         | A higher GitHub limit for the repo list, optional |

On 2026-12-05 all but the two `CONTACT_EMAIL` settings were filled in on this PC; the admin's optional `GITHUB_TOKEN` was added to the list afterwards. Without `SITE_URL` the sitemap is empty and share previews point at the local address.

### How changes reach the site

Pages are built from the database and cached. After a save, delete or reorder, the admin calls the site, and each page is rebuilt on its next visit. A note published after a build gets its page when first requested.

If the site can't be reached, the change is still saved and the admin says the site is behind. Saving any entry again retries. The home and projects pages are also rebuilt every six hours for the GitHub data, and Refresh from GitHub on the admin's Repos screen does it at once. Other pages show changes made any other way (the seed script, a migration, the database console) only after the next admin change or a new build.

## Admin

Only one GitHub account can get in, matched on its numeric id, which stays the same if the username changes. The check runs before a user is created, on every later sign-in, and again on every page. Each new page, server action or query must start with `requireAdmin()` from `src/lib/auth/dal.ts`.

### What it does

- **Content:** add, edit and delete projects, repos, products, services, process steps, testimonials, experience, tools, notes, photos, watching, globe pins, social links and links page rows. Lists ordered by hand are rearranged by dragging a row by its handle.
- **Sections:** Settings, Sections hides the off-screen section, running chart, listening card or globe and keeps their content.
- **Hiding:** every list but notes has a **Visibility** switch, marked Shown or Hidden. A hidden entry stays in the admin and leaves the website.
- **Notes:** the body is Markdown, with a preview beside it and a button that adds an image.
- **Images:** upload one, or type an address. Large pictures are shrunk to 2400 pixels and saved as WebP, up to 5 MB.
- **Working with lists:** each is a table with a search box. An entry opens in a sidebar and keeps its own address.
- **Saving:** Ctrl+S or ⌘S saves, and leaving the page with unsaved changes asks first.
- **Settings:** the hero, footer and contact email, the profile picture, the track on repeat, the running week, the timeline axis and GitHub. Unused files clears old uploads.
- **Pictures of you:** the sidebar and the tab icon use the uploaded profile picture. The account button at the top right uses the GitHub one.
- **Messages:** newest first, with an unread count. Opening one marks it read. The site's contact form fills it.

Each kind of content has one description in `src/lib/content/resources` and one Zod schema in `packages/validators`; the list and form screens are built from those.

Replaced or deleted images stay in the bucket until cleared out from Unused files. In the sidebar, the browser's Back button leaves without asking about unsaved changes.

### First-time setup

This is done on this PC. These steps are for setting up another machine.

1. On GitHub, open Settings, Developer settings, OAuth Apps, New OAuth App. Homepage URL: `http://localhost:3001`. Callback URL: `http://localhost:3001/api/auth/callback/github`.
2. Copy the client ID, then generate a client secret.
3. Open `https://api.github.com/users/<username>` and copy the number in the `id` field.
4. Put the three values in `apps/admin/.env.local` as `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ADMIN_GITHUB_ID`. The database address and the cookie secret are already there.
5. Run `pnpm --filter admin dev` and open `http://localhost:3001`.

An OAuth app has one callback URL, so the deployed admin needs a second app and its own values. `.env.example` explains every setting.

## Good to know

- Don't add a `loading.tsx` above `content/[resource]` or `messages` in the admin: one shared loading screen used to cover the table.
- Every new admin page, server action or query starts with `requireAdmin()`. The one exception is reading the profile picture (`src/lib/profile.ts`), which the sign-in page needs for its tab icon.
- The apps run on fixed ports, 3000 for the site and 3001 for the admin. If another project holds one, `pnpm dev` fails for that app.
- Note bodies are plain Markdown, not MDX: Cloudflare Workers block `eval`.
- The contact form's limits are 3 messages an hour from one address and 30 in total. If a flood blocks real visitors, add Cloudflare Turnstile.
- The globe calls ipwho.is and Open-Meteo from the visitor's browser. A note under the pins says so.
- Only publish music you have the right to publish.
- A hurdle run without a fall always takes about 1 minute 56 seconds, since speed depends only on distance.
- `R2_PUBLIC_URL` in `apps/admin/.env.local` is not read by the code and can be removed.
