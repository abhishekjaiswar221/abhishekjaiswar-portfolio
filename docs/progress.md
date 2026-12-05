# Portfolio v2: progress update

As of 2026-12-05

## Where to resume

The home page's GitHub activity section and the projects page now read live data from GitHub on this PC. Next: tidy the [repo list](#live-repos) in the admin, then the running week from Strava and booking with Cal.com.

## Empty states and the seed

A database with tables but no content, or with no tables yet, now gives a working site: the hero and contact form show, empty sections are left out, and the projects and notes pages say there is nothing yet. A database that can't be reached still fails, so a build never publishes a blank site; a visitor then sees “This page didn't load” with a button to try again.

The seed stays, to try the site with every section filled: `pnpm --filter @repo/db migrate`, then `pnpm --filter web seed`. It was trimmed to three repos and three notes. Its pictures are in `apps/web/public/seed`; `public/img` holds only the site's own images. On 2026-12-05 the 20 picture addresses in the live database were changed from `/img/` to `/seed/`.

| Where an image or file is uploaded | What to know                                 |
| ---------------------------------- | -------------------------------------------- |
| Projects: screenshot               | One per project                              |
| Experience: company logo           | Also set its width and height by hand        |
| Photos                             | One per travel photo                         |
| Globe pins: photo                  | Four seed pins share one placeholder picture |
| Notes: pictures in the body        | Added with the button beside the editor      |
| Settings, Listening: music         | An MP3                                       |

An upload goes to R2 and changes only that entry. The seed picture stays in the repo, and a replaced upload stays in the bucket until it is [cleared out](#unused-files).

Checked with typecheck, lint, tests, builds against a throwaway database with and without tables, the built empty site in the browser, and the live site's pictures after the move.

## Icons, search and AI visibility

Added on 2026-12-05: both apps have an “aj” icon (`icon.svg`, `favicon.ico`, `apple-icon.png` in each `src/app`). It is kept as files, not an admin upload: it rarely changes. Icons are the exception to the WebP rule.

A scan of the local site the same day found one `h1` and a title and description on every page tried, content rendered on the server, working `robots.txt` and `sitemap.xml`, and a real 404. Missing:

- [x] Canonical address on every page
- [x] Structured data: `Person` and `WebSite` sitewide, services and projects on the home page, the repo list, `BlogPosting` and breadcrumbs on notes
- [x] `/llms.txt` built from the database (cheap, though no major engine has said it relies on it)
- [x] Last-changed dates for the four main pages in the sitemap
- [ ] An RSS feed for notes
- [ ] A share picture for each note (all pages use one card)
- [ ] A web app manifest, and a theme colour for dark mode
- [x] Security headers (framing, content type, referrer) on both apps, and `poweredByHeader: false`
- [ ] A short privacy page covering the contact form and the globe's two outside services
- [ ] After deploying: `SITE_URL`, Google Search Console and Bing Webmaster Tools, analytics
- [ ] Links to the site from the GitHub profile, LinkedIn and other profiles

Canonical addresses, structured data, `/llms.txt` and the sitemap need `SITE_URL`; without it they are left out. Testimonials are in neither the structured data nor `/llms.txt`. A sitemap date moves when something is saved, not when a row is deleted or GitHub changes. Checked with tests and a local production build with a sample address; not yet with Google's Rich Results Test, which needs the deployed site. On Cloudflare, check the headers are still sent.

Placeholder content still showing: the contact email, three testimonials, `your-handle` links, `#` and sample links, seed pictures, sample jobs and products, and the “nov 2026” status line. See [Before launch](#before-launch).

## Runner and cursors

Changed on 2026-12-05. The footer's hurdle runner now ends at a 400 m finish line, stays inside its box at the top of a jump, stops speeding up at 8 pixels a frame (before, a very long run let hurdles pass through the runner), ignores a held key, and waits a moment after a fall before a press restarts it. A clean run always takes about 15 seconds, since speed depends only on distance. In the admin, everything that can be pressed shows the hand cursor; on the site the links and buttons already did.

## Unused files

Added on 2026-12-05: the admin's Settings, Unused files screen lists uploads that nothing in the database refers to, and deletes the ticked ones after a confirmation. It reads every table, leaves out uploads from the last day, checks again at the moment of deleting, deletes nothing if the bucket or database can't be read, and warns when the database uses none of the files. It judges only by the database it is connected to.

Checked with typecheck, lint, tests and, in the browser, a throwaway copy with a local database and a folder in place of the bucket. It has not been tried against the real bucket.

## GitHub activity

Added on 2026-12-05, under your own products: contributions and public repositories, most used languages, a year of days with the longest streak and best day, and recent commits. The admin's Settings, GitHub page shows or hides the section and each block, sets the username and the number of commits, and leaves named repos out of languages and commits.

- [x] Make a fine-grained token at github.com/settings/personal-access-tokens with repository access “Public repositories” and no extra permissions
- [x] Put it in `apps/web/.env.local` as `GITHUB_TOKEN`
- [ ] Renew the token before it expires; the section is left out once GitHub rejects it
- [ ] When deploying, set `GITHUB_TOKEN` for the build as well as the running site

Without a token, or if GitHub rejects it, the section is left out and the build still passes. Repos are read as public only. The contribution total is whatever GitHub counts for the profile. Recent commits come from the default branch of the ten most recently pushed repos, at most three from each, without merges or bots.

The answer from GitHub is kept for an hour, so the home page is now rebuilt hourly. On Cloudflare that timed rebuild needs OpenNext's revalidation queue.

Checked with typecheck, lint, tests (41 web, 128 admin with 9 skipped), a production build with a rejected token, and a copy of both apps: the section was fed the public GitHub data of 2026-12-05 in place of the token request, and the admin form saved to a throwaway database. With the real token, the section loaded on the local site on 2026-12-05 with no console errors.

## Live repos

The projects page lists every public repo, forks aside, newest push first. The repo named after the account (the profile readme) and empty repos are skipped. Entries under Content, Repos show beside them, for private work; one with the same name as a GitHub repo stands in for it. Settings, GitHub switches the GitHub list off or leaves named repos out, and that list also applies to languages and recent commits. If GitHub can't be read, the page shows the admin entries alone.

A repo sits under “client work”, “products” or “tools” when it has the topic `client`, `product` or `tool` on GitHub. A filter with nothing under it is not offered.

- [ ] Delete the placeholder entries under Repos. `the-shopping-booth` is hiding the real repo of that name
- [ ] Leave out practice repos under Settings, GitHub
- [ ] Add the filter topics to the repos on GitHub (none had one on 2026-12-05)
- [ ] The links page's Quick Quote row points at the products filter: tag a repo `product` or change the row

Checked with typecheck, lint, tests (45 web, 128 admin with 9 skipped) and the local site with the real token: 47 cards, 36 from GitHub and 11 admin entries, on desktop and phone widths. The new admin switch was not tried in a browser.

## Earlier

Images and music can be uploaded from the admin. The web app's R2 settings are filled in on this PC; an upload from the signed-in admin showing on the site is still to be confirmed. Then [set up the email copy](#2-make-the-contact-form-work).

To run the apps: `pnpm --filter web dev --port 3000` and `pnpm --filter admin dev --port 3001`.

## Later on 2026-12-03

| Work                                          | State                                     | Checked how                                     |
| --------------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| Table no longer covered when an entry opens   | Done                                      | A copy of the admin with a local database       |
| Admin top bar, Ctrl+K, full-width screens     | Done                                      | The same copy, wide and phone widths            |
| Play the track on repeat from an uploaded MP3 | Done, **needs the web app's R2 settings** | The same copy, with a folder standing in for R2 |

The copy had its own database and a stand-in sign-in, so none of this has been tried by the signed-in owner on the live content.

The table was covered because one loading screen wrapped every admin page. Each list now has its own loading boundary; don't add a `loading.tsx` above `content/[resource]` or `messages`.

Music: upload an MP3 (up to 15 MB) under Settings, Listening. Visitors hear it only after pressing play. The hero ticket line labelled "now playing" always shows that track, and gets the play button too. Only upload music you have the right to publish.

## Progress on 2026-12-02 and 03

| Work                                              | State                                    | Checked how                                                         |
| ------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| Contact messages saved for the admin inbox        | Done                                     | In the browser, against the live database                           |
| Enquiry copy by email, through Google Apps Script | Code done, **not set up**                | Tests only                                                          |
| Admin lists as tables, entries in a sidebar       | Done                                     | Preview page with sample rows                                       |
| Light and dark button, admin and site             | Done                                     | Site in the browser; admin in the preview page                      |
| Admin search and unread filter                    | Done                                     | Preview page; the unread filter was not clicked through             |
| Ctrl+S, save pop-up, unsaved-changes warning      | Done                                     | Preview page                                                        |
| Share previews, sitemap, robots file              | Done, needs `SITE_URL` once deployed     | Local server with a sample address                                  |
| Contact message drafts                            | Done                                     | In the browser                                                      |
| Image upload to R2                                | Done, **site not yet set up to read it** | Real bucket with a test image; upload buttons with stand-in storage |

All of it is committed on `dev-v2`.

The preview page was temporary and has been removed. None of the admin changes has been tried by the signed-in owner on the live content.

### Waiting on the owner

- [x] Add the four `R2_` settings to `apps/web/.env.local`
- [ ] Upload a picture from the admin and check it on the site
- [ ] Upload a track under Settings, Listening, and play it on the site
- [ ] Try search, saving and the sidebar on the real admin
- [ ] Set up the enquiry email (`docs/apps-script/contact-email.gs`)
- [ ] Delete the “Test enquiry” message
- [ ] Replace the placeholder content listed under [Before launch](#before-launch)

### Left to build

- [ ] The running week from Strava, booking with Cal.com
- [ ] [Deploy to Cloudflare](#5-deploy)
- [ ] Browser tests and a CI workflow
- [x] Clean up replaced images in the bucket (Settings, Unused files)

## Summary

Every page in the static Field Notebook design (`design/`) is now ported to `apps/web` (Next 16.4, React 19.2, Tailwind 4): the home page, projects, links, the notes index, the note post and the 404 page. All work is on branch `dev-v2`, one conventional commit per feature. Lint and typecheck pass, and each part was checked in the browser.

`packages/db` holds the schema, three migrations and a seed script, all tested against an in-memory Postgres. The Neon database (Singapore) has the 20 tables, all three migrations and the current content. **The site now reads that content from the database**, and the admin tells it to rebuild its pages after a change. This was tested with a local production build, and on 2026-12-02 the owner confirmed that an admin change works on this PC. It has not been tried on Cloudflare.

The admin app (`apps/admin`) can edit all the content and read contact messages. **GitHub sign-in is set up on this PC** (see [Admin](#admin)). Not every editing screen has been tried on the live database yet. Image uploads to Cloudflare R2 are built. On 2026-12-03 a test image was written to the bucket, served by a local production build and deleted. An upload from the signed-in admin has not been tried.

**The contact form saves each enquiry to the database**, where the admin inbox reads it. This was checked in the browser against the live database on 2026-12-02, which left one message named “Test enquiry” in the inbox to delete. The copy by email is written but not set up, so no email is sent yet.

On 2026-12-03 the admin got tables with a sidebar, search, Ctrl+S and a light and dark button; the site got share previews, a sitemap, a robots file and contact drafts. The admin screens were checked in a temporary preview page with sample rows, because the browser used for testing can't sign in, so try them once on the real admin.

The site is not ready to launch. Much of the content is still placeholder.

## What's done

Newest first.

| Commit                | Part             | What it does                                                                       |
| --------------------- | ---------------- | ---------------------------------------------------------------------------------- |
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
- **Uploads:** `packages/storage` talks to R2. Both apps serve `/media/<name>` from the bucket, the admin only to its signed-in user.
- **Images:** WebP, quality 90 in production. The dev server serves quality 70, because Next adds that value to the allowed list in development.
- **Globe:** cobe is pinned to 2.0.1 because the label projection maths matches that version. The globe loads only near the screen, stops when idle and falls back to a static image without WebGL.

## Database

All content has a table in `packages/db/src/schema`. Values that exist once (hero copy, footer line, contact email, the track on repeat, the running week, the timeline axis, the GitHub options) are rows in `settings`. Note bodies are stored as Markdown. The sign-in tables are in `schema/auth.ts`.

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

| Where                   | Setting                | Used for                                   |
| ----------------------- | ---------------------- | ------------------------------------------ |
| `apps/web/.env.local`   | `DATABASE_URL`         | Reading content, **also during a build**   |
| `apps/web/.env.local`   | `REVALIDATE_SECRET`    | Accepting the admin's rebuild requests     |
| `apps/web/.env.local`   | `CONTACT_EMAIL_URL`    | The Apps Script web app, optional          |
| `apps/web/.env.local`   | `CONTACT_EMAIL_SECRET` | The secret that script checks              |
| `apps/web/.env.local`   | `SITE_URL`             | The public address, set once deployed      |
| `apps/web/.env.local`   | `GITHUB_TOKEN`         | GitHub activity and repos, also in a build |
| `apps/web/.env.local`   | `R2_*` (four settings) | Serving uploaded images, a read-only token |
| `apps/admin/.env.local` | `R2_*` (four settings) | Uploading images                           |
| `apps/admin/.env.local` | `SITE_URL`             | The site to tell, locally port 3000        |
| `apps/admin/.env.local` | `REVALIDATE_SECRET`    | The same value as the web app's            |

On 2026-12-05 all but the two `CONTACT_EMAIL` settings were filled in on this PC. Without `SITE_URL` the sitemap is empty and share previews point at the local address.

### How changes reach the site

Pages are built from the database and cached. After a save, delete or reorder, the admin calls the site, and each page is rebuilt on its next visit. A note published after a build gets its page when first requested.

If the site can't be reached, the change is still saved and the admin says the site is behind. Saving any entry again retries. The home and projects pages are also rebuilt hourly for the GitHub data. Other pages show changes made any other way (the seed script, a migration, the database console) only after the next admin change or a new build.

## Admin

Only one GitHub account can get in, matched on its numeric id, which stays the same if the username changes. The check runs before a user is created, on every later sign-in, and again on every page. Each new page, server action or query must start with `requireAdmin()` from `src/lib/auth/dal.ts`.

### What it does

- **Content:** add, edit and delete projects, repos, products, services, process steps, testimonials, experience, tools, notes, photos, watching, globe pins, social links and links page rows. Lists ordered by hand can be rearranged.
- **Notes:** the body is Markdown, with a preview beside it and a button that adds an image.
- **Images:** upload one, or type an address. Large pictures are shrunk to 2400 pixels and saved as WebP, up to 5 MB.
- **Working with lists:** each is a table with a search box. An entry opens in a sidebar and keeps its own address.
- **Saving:** Ctrl+S or ⌘S saves, and leaving the page with unsaved changes asks first.
- **Settings:** the hero, footer and contact email, the track on repeat, the running week and the timeline axis.
- **Messages:** newest first, with an unread count. Opening one marks it read. The site's contact form fills it.

Each kind of content has one description in `src/lib/content/resources` and one Zod schema in `packages/validators`; the list and form screens are built from those.

Replaced or deleted images stay in the bucket until cleared out from Unused files. In the sidebar, the browser's Back button leaves without asking about unsaved changes.

### First-time setup

This is done on this PC. These steps are for setting up another machine.

1. On GitHub, open Settings, Developer settings, OAuth Apps, New OAuth App. Homepage URL: `http://localhost:3001`. Callback URL: `http://localhost:3001/api/auth/callback/github`.
2. Copy the client ID, then generate a client secret.
3. Open `https://api.github.com/users/<username>` and copy the number in the `id` field.
4. Put the three values in `apps/admin/.env.local` as `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `ADMIN_GITHUB_ID`. The database address and the cookie secret are already there.
5. Run `pnpm --filter admin dev --port 3001` and open `http://localhost:3001`.

An OAuth app has one callback URL, so the deployed admin needs a second app and its own values. `.env.example` explains every setting.

## Before launch

The biggest item is the testimonials, which are invented quotes. Replace the content in the admin. The contact email matters more now, because the form shows it when a message fails to send.

- [ ] Set up the email copy of each enquiry (`docs/apps-script/contact-email.gs`)
- [ ] Delete the “Test enquiry” message from the inbox
- [ ] After deploying, set `SITE_URL` for the web build, then paste a link into the sites you share on and check the preview picture shows (it is WebP)
- [ ] Replace the placeholder contact email (Footer and contact)
- [ ] Replace the three placeholder testimonials
- [ ] Replace placeholder projects and screenshots
- [ ] Replace placeholder repos and the `your-handle` GitHub links (repos and projects)
- [ ] Replace placeholder products, jobs and company logos
- [ ] Review the service copy
- [ ] Write the notes: six of seven have no body, and the sample post needs its real picture
- [ ] Replace travel photos and globe pins; four pins share one placeholder photo
- [ ] Update the hero status line, which still says Nov 2026, and confirm the ticket
- [ ] Add the Spotify playlist and résumé rows to the links page once both exist

The globe calls two outside services from the visitor's browser, as in the design: ipwho.is for the rough city and Open-Meteo for the weather. A note under the pins tells visitors this, and the result is kept only for the browser tab.

## Next up

In order. Step 1 is done, and so is the sign-in setup in step 3.

### 1. Read the site from the database (done)

- [x] Check that OpenNext supports the Next version in use
- [x] Replace `src/content/*.ts` with database queries
- [x] Render note bodies from Markdown, with Shiki for code
- [x] Let a new note get a page without a new build
- [x] Add a secret `/api/revalidate` route and call it when the admin changes content
- [x] Make the running chart's scale follow the data
- [x] Replace the label match that hid a ticket line with a "home only" flag

On OpenNext, checked on 2026-12-01: `@opennextjs/cloudflare` 1.20.19 asks for Next `>=15.5.29 <16` or `>=16.4.5`, so 16.3.0 could not be deployed and both apps moved to 16.4.6. [A reported failure of dynamic routes on a 16.4 test release](https://github.com/opennextjs/opennextjs-cloudflare/issues/1355) is closed as fixed. Nothing has been deployed yet, so none of this is proven on Cloudflare.

On notes: Cloudflare Workers block `eval`, so MDX stored in the database cannot be evaluated when a page is requested. Bodies are therefore stored as plain Markdown, and Shiki uses its JavaScript regex engine.

### 2. Make the contact form work

- [x] Save each message to `contact_messages` with a server action, so it shows in the admin inbox
- [x] Show an error if saving fails, and the thank-you only when it succeeds
- [x] Add spam protection and a limit on repeat sends
- [ ] Email each enquiry through Google Apps Script. The code is ready; the setup steps are at the top of `docs/apps-script/contact-email.gs`

The site will run on a free Cloudflare address with no domain of its own, so email goes through a script in the owner's Google account in place of Resend. An enquiry is saved first, and a failed email is only logged.

Spam protection is a hidden field that only scripts fill in, plus limits per hour: 3 messages from one address and 30 in total. A flood can use up the total and block real visitors for that hour; the form then shows the contact email. If that happens, add Cloudflare Turnstile.

### 3. Admin sign-in

- [x] Create the GitHub OAuth app and fill in its three values (see [First-time setup](#first-time-setup))
- [ ] Try every editing screen and the inbox on the live database

### 4. Images and outside services

- [x] Upload images from the admin to Cloudflare R2, and let the site load them
- [x] Fill in the `R2_` settings in `apps/web/.env.local` (see `.env.example`; the token should be “Object Read only”)
- [ ] Upload one picture from the real admin and check it shows on the site
- [x] Show live repos from GitHub on the projects page
- [ ] Fill the running week from Strava
- [ ] Set up booking with Cal.com

The track on repeat and the watching list stay hand-edited for now.

### 5. Deploy

The site will start on a free `workers.dev` address with no domain of its own. Cloudflare now [recommends vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), still in beta, over OpenNext for new Next.js apps. The plan stays with OpenNext; run `npx vinext check` before deploying to compare. Uploaded images are already served through the site, so the bucket's `r2.dev` address can be switched off. An R2 binding could later replace the web app's token.

- [ ] Deploy to Cloudflare with OpenNext, with the incremental cache in R2 and the tag cache in D1
- [ ] Set the [settings](#settings-the-apps-need) on the deployed apps, with a new `REVALIDATE_SECRET`. The web build needs `DATABASE_URL`
- [ ] Check on Cloudflare that an admin change reaches the site and that a new note gets a page
- [ ] Check the Worker's size against the plan's limit (3 MiB compressed on Free, 10 MiB on Paid). A timed rebuild, if wanted later, also needs a queue
- [ ] Add the revalidation queue for the home page's hourly rebuild
- [ ] Set up Vercel for previews
- [ ] Create a second GitHub OAuth app for the deployed admin
- [ ] Add Cloudflare Web Analytics

The content under [Before launch](#before-launch) can be replaced in the admin at any point. Editing the files in `apps/web/scripts` doesn't change a database that already has content.

## Gaps

Found in a review of the code on 2026-12-01. These are in addition to the steps above and the launch list.

### Fix before launch

- [x] **Link previews:** every page names the preview card, now a WebP file. Needs `SITE_URL` once deployed.
- [x] **Search:** a sitemap and a robots file.
- [ ] **Outside images:** an image with an `https://` address shows, but unoptimised, because `apps/web/next.config.ts` allows no outside hosts. Uploaded images are served from `/media/` and are not affected.

### Project upkeep

- [ ] **Browser tests:** `apps/web` now has tests for its queries, note rendering and the revalidate route, but there are no browser tests (Playwright was proposed).
- [ ] **Automatic checks:** there is no CI workflow in the repo, so checks run only through the local commit and push hooks.
- [x] **README:** rewritten on 2026-12-05 with setup, settings, commands and troubleshooting.
- [ ] **Format check:** `pnpm format:check` fails on `AGENTS.md`, `CLAUDE.md`, `commitlint.config.mjs` and both apps' `package.json`. These files have Windows line endings on this PC; with those ignored, Prettier would change nothing.

Typecheck, lint and tests passed during the review. The admin run had 110 tests passed and 9 skipped; a test in `content-resources.test.ts` runs only for kinds of content that reject repeated values. The review did not include a browser check or a connection to the live database.

After step 1, typecheck, lint, tests and both builds pass on Next 16.4.6: 39 validator, 6 database, 16 web and 116 admin tests, with 9 skipped. On a local production build, the home page and a note were checked in the browser with no console errors, and an admin-style rebuild request made cached pages render again.

After step 2, typecheck, lint and tests pass, with 27 web tests. In the browser, a message was saved to the live database, and a blocked request showed the error and left the form filled in. No build was run, and the email script has not run in a Google account.

After the 2026-12-03 changes, typecheck, lint, tests and both builds pass: 39 validator, 6 database, 34 web and 119 admin tests, with 9 skipped.

After image upload, typecheck, lint, tests and both builds pass: 39 validator, 6 database, 10 storage, 34 web and 123 admin tests, with 9 skipped. The upload buttons were checked in the browser with a stand-in for storage.
