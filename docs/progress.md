# Portfolio v2: progress update

As of 2026-12-01

## Summary

Ten parts of the home page are now ported from the static Field Notebook design (`design/`) to `apps/web` (Next 16.3, React 19.2, Tailwind 4): the motion system and nine sections. All work is on branch `dev-v2`, one conventional commit per feature, and nothing has been pushed. Lint and typecheck pass, and each section was checked in the browser with no console warnings.

## What's done

Newest first. The foundation commits (Turborepo, tooling, tokens, nav, footer) came before the home sections.

| Commit                | Part           | What it does                                                                                                                         |
| --------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `36ad181`             | Globe          | cobe WebGL globe with passport-stamp pins that fly into view, the visitor's rough city and live temperatures, a static WebP fallback |
| `21c01da`             | Off-screen     | Taped travel photos, watching list, a running-week bar chart from daily km, the track on repeat                                      |
| `6a07250`             | Experience fix | Logos sized from their attributes, which clears a `next/image` warning                                                               |
| `aa749cb`             | Stack          | Icon tiles for build and ship tools, brand colour on hover, name tags kept on screen                                                 |
| `05ab181`             | Images         | Every image served as q90 WebP                                                                                                       |
| `0029860`             | Experience     | Job list that switches to a timeline with growing bars                                                                               |
| `001c815`             | Testimonials   | Three quote cards (placeholders)                                                                                                     |
| `c3c0b05`             | Services       | Service list and four process steps                                                                                                  |
| `aba59f6`             | Products       | Ticket cards for own products, live or archived                                                                                      |
| `131f488`             | Field entries  | Project cards with screenshot, outcome count-up and status stamp                                                                     |
| `c75f983`             | Hero           | Two-line headline, CTAs and the status ticket                                                                                        |
| `fcdc9fa`             | Motion         | Scroll reveal, text decode and number count-up                                                                                       |
| `6ba6d3d`             | Footer         | X link in place of Instagram                                                                                                         |
| `57147a6`             | Footer         | Footer with IST clock and links                                                                                                      |
| `d2541b7`             | Nav            | Sticky nav, theme toggle, phone menu                                                                                                 |
| `3d15498`             | Base           | Field Notebook tokens and base styles                                                                                                |
| `ad4eb6c`             | Design         | Static design added to `design/` as the reference                                                                                    |
| `e9f77bd`             | Build          | Turborepo with `web` and `admin` apps                                                                                                |
| `99c6b85` / `d8a441d` | Tooling        | husky, lint-staged, commitlint, Prettier                                                                                             |

## How it's built

Each section is a component, a CSS file and a content file, so the content can move to the admin database later without touching layout.

- **Components:** `src/components/<section>/`. Client components only where there is interaction (experience toggle, stack tiles, globe).
- **Styles:** `src/styles/components/<section>.css` in `@layer components`, imported in `globals.css`. Tilts use the `rotate` property so the reveal animation can't reset them.
- **Content:** `src/content/*.ts`, typed. Placeholders from the design are marked in comments.
- **Motion:** `lib/reveal.ts` drives `data-reveal`, `data-decode` and `data-count`. It respects reduced motion and shows everything if the script fails.
- **Images:** all high-quality WebP (q90). `next.config.ts` allows only WebP at quality 90. `next/image` width and height match the displayed size.
- **Globe:** cobe is pinned to 2.0.1 because the label projection maths matches that version. cobe wraps its canvas in its own div, so the canvas is created outside React. The globe loads only near the screen, stops when idle and falls back to a static image without WebGL.

## Before launch

The biggest item is the testimonials: they are invented placeholder quotes and must be replaced with real ones.

- [ ] Replace the three placeholder testimonials (`content/testimonials.ts`)
- [ ] Replace placeholder projects and screenshots (`content/projects.ts`, `public/img/shot-*.webp`)
- [ ] Replace placeholder products, jobs and company logos (`content/products.ts`, `content/experience.ts`)
- [ ] Replace travel photos and globe pins; four pins share one placeholder photo (`content/offscreen.ts`, `content/pins.ts`)
- [ ] Confirm the hero status line ("open for projects · nov 2026")

The globe calls two outside services from the visitor's browser, as in the design: ipwho.is for the rough city and Open-Meteo for the weather. A note under the pins tells visitors this, and the result is kept only for the browser tab.

## Next up

The home page has two sections left, then the site-wide features and the other pages.

1. Notes section (latest notes on the home page)
2. Contact section: form validation, toast, copy-to-clipboard
3. ⌘K command menu
4. Hurdle-runner mini game in the footer
5. Pages: projects, links, notes index, note post, 404
6. Later: the admin app, shared packages, and deployment to Cloudflare with OpenNext

Nothing is pushed yet; pushing `dev-v2` waits for your go-ahead.
