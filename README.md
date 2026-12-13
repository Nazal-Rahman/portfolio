# Bench Log

A public, read-only portfolio for a B.Tech student who builds electronics
(breadboard, circuits, IoT) and web (personal sites, client sites, small
AI-assisted tools). This is the front end only — no login, no database, no
admin panel. All content lives in one typed file so it is easy to edit now
and easy to wire up to a real backend later.

Design: flat mint background, orange header and bottom nav, cream paper
cards, thick ink outlines with hard offset shadows, extruded display type,
a ruled-notebook look for bench notes, and a spinning-record "Now building"
panel — in the spirit of the reference mood board, built from scratch with
original SVG illustrations (no external images, no stock icons).

## Stack

Plain React 19 + TypeScript, bundled by esbuild, with hand-written CSS (no
Tailwind, no UI kit). No framework lock-in: it is a static site that can be
hosted anywhere, including Vercel with zero configuration.

- `src/data/types.ts` — the content model. Every field exists even when
  empty, so a future admin "Studio" can generate one form per type.
- `src/data/content.ts` — all current content (profile, six sample
  projects, journey, qualifications, certificates). **Edit this file to
  change anything on the site.** Every sample record has `sample: true`;
  remove that flag (or delete the record) once you replace it with a real
  build.
- `src/data/selectors.ts` — the single entry point the pages read through
  (`getContent()`), plus filtering/sorting helpers. Swapping this file's
  body for a Firestore read is the only change a future backend needs.
- `src/router.tsx` — a ~70-line History API router (six routes, one query
  param family) — not worth a dependency.
- `src/components/` — reusable pieces: `Icon` (hand-drawn line icons),
  `Art` (illustrated project covers), `ui.tsx` (chips, link rows, tabs,
  project rows), `Layout` (header, footer, bottom tab bar, background
  shapes), `Player` (the "Now building" panel), `Featured`.
- `src/pages/` — Home, Work, Project, Journey, Credentials, About, NotFound.

## Run it locally

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000, rebuilds on save
```

```bash
npm run typecheck  # tsc --noEmit
npm run build       # production build to ./dist
```

## Deploy to Vercel

This repo includes `vercel.json` already configured:

```bash
npm i -g vercel     # if you don't have it
vercel               # first deploy, follow the prompts
vercel --prod        # subsequent deploys
```

Or connect the GitHub repo in the Vercel dashboard — it auto-detects the
build command (`npm run build`) and output directory (`dist`) from
`vercel.json`. No environment variables are needed for this version.

## Editing content

Open `src/data/content.ts`. Everything is strongly typed, so your editor
will tell you if a field is missing or misspelled. A few things to know:

- **Adding a project**: copy an existing object in the `projects` array,
  give it a unique `slug` (used in the URL `/work/<slug>`), and fill in the
  fields. Leave `circuit` / `firmware` / `webpage` out entirely for a web
  project — those three sections only render for `category: 'electronics'`
  and only when they have text, links, or files.
- **Code files**: each one needs `repoUrl` (the GitHub repository) and
  `url` (the direct link to that file) — the project page always shows
  the GitHub button next to the file.
- **AI-assisted tools**: set `aiAssisted: true` to show the "AI-assisted"
  chip on a web tool.
- **Sample flag**: every seed record has `sample: true`, which shows the
  small "Sample" pill. Set it to `false` (or delete the record) once it is
  replaced with your own build.
- **Certificates with no image**: leave `imageUrl` unset or `''` — the
  card simply omits the image block, no placeholder box.

## What is intentionally not built

Per the brief, this pass is front end only:

- No sign-in, no admin "Studio", no database.
- No file or video upload — media is links (GitHub, Vercel, Netlify,
  Drive, Instagram), shown with their full URL.
- `src/data/selectors.ts#getContent()` is the one seam a later backend
  (Firebase Auth + Firestore, as planned) needs to replace; no other file
  should need to change.

## Accessibility and quality notes

- Semantic landmarks, skip link, visible focus rings, `aria-current` on
  the active nav link, roving-tabindex keyboard-operable tabs.
- All decorative art and background shapes are `aria-hidden`.
- Every external link shows its full URL in monospace and opens in a new
  tab with `rel="noopener noreferrer"`.
- `prefers-reduced-motion` turns off hover transforms and the spinning
  record.
- No horizontal scroll checked at 360–1280px. Tap targets are at least
  44px (mostly 48–56px) on the bottom tab bar, header nav, and buttons.
- Status is always shown as text + dot meter, never color alone.

## Design decisions changed from the original brief

The brief (written before the reference images) called for an "instrument
manual" look (cream/white, filament orange, IBM Plex Mono) or a
neubrutalist scrapbook look. The final direction follows the **Past
Playback** reference image instead, since it was given as the literal
target: flat mint background, orange chrome, cream cards, thick ink
outlines with hard (not blurred) offset shadows, extruded display type,
and a spinning-record "now playing" panel — reinterpreted here as "now
building." Google Fonts used: Fraunces (display), DM Sans (body), Courier
Prime (mono/labels), Patrick Hand (handwritten bench notes). No purple,
no gradients, no glassmorphism, no emoji icons — all icons and project
"cover art" are original inline SVG.
