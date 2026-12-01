# Portfolio v2: progress update

As of 2026-12-01

## Summary

Every page in the static Field Notebook design (`design/`) is now ported to `apps/web` (Next 16.3, React 19.2, Tailwind 4): the home page, projects, links, the notes index, the note post and the 404 page. All work is on branch `dev-v2`, one conventional commit per feature. Lint and typecheck pass, and each part was checked in the browser.

The site is not ready to launch. Much of the content is still placeholder, and **the contact form does not send anything yet**: it checks the fields and shows a thank-you.

`origin/dev-v2` is at `0f52124`. Everything committed after it is local only.

## What's done

Newest first.

| Commit                | Part           | What it does                                                                       |
| --------------------- | -------------- | ---------------------------------------------------------------------------------- |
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
- [ ] Confirm the hero status line and ticket (`content/home.ts`)
- [ ] Add the Spotify playlist and résumé rows to the links page once both exist (`content/links.ts`)

The globe calls two outside services from the visitor's browser, as in the design: ipwho.is for the rough city and Open-Meteo for the weather. A note under the pins tells visitors this, and the result is kept only for the browser tab.

## Next up

The design port is finished. What remains is the backend and release work.

1. Database (Neon and Drizzle) and the admin app with GitHub sign-in
2. Move content into the database, and images to R2
3. Contact sending with Resend, booking with Cal.com, live repos from GitHub
4. Deployment to Cloudflare with OpenNext

One point to settle before notes move to the database: Cloudflare Workers block `eval`, so MDX stored in the database cannot be evaluated when a page is requested. Notes need to be rendered without `eval`, or compiled during a build.
