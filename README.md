<div align="center">
  <img src="./public/favicon.svg" width="72" height="72" alt="NEXORA logo">
  <h1>NEXORA</h1>
  <p><strong><em>Ideas engineered into reality.</em></strong></p>
  <p>A project universe by <strong>Yogendra Bhange</strong> — 96 builds across AI, web, IoT, engineering, and more.</p>
  <p>
    <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19">
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5">
    <img src="https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white" alt="Vite 7">
    <img src="https://img.shields.io/badge/Deploy-Netlify-00c7b7?logo=netlify&logoColor=white" alt="Deployed on Netlify">
  </p>
  <p>
    <a href="#project-highlights">Explore the project</a> ·
    <a href="#1-run-it-locally">Run it locally</a> ·
    <a href="#7-deploy-to-netlify">Deploy to Netlify</a>
  </p>
</div>

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/projects/civicpulse-ai/cover-960.webp" alt="Illustrative cover artwork for CivicPulse AI" width="100%">
      <strong>CivicPulse AI</strong><br><sub>AI · civic technology</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/projects/mediqueue-sih1620-opd-management/cover-960.webp" alt="Illustrative cover artwork for MediQueue" width="100%">
      <strong>MediQueue</strong><br><sub>Healthcare · full stack</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/projects/arduino-rover/cover-960.webp" alt="Illustrative cover artwork for Arduino Rover" width="100%">
      <strong>Arduino Rover</strong><br><sub>Electronics · robotics</sub>
    </td>
  </tr>
</table>

<p align="center"><sub>Original, code-generated project artwork — illustrative, not product screenshots.</sub></p>

## Project highlights

| Discover | Explore | Get help |
| --- | --- | --- |
| Browse 96 projects across 9 categories, with searchable, shareable filters and sorting. | Open detailed project pages with galleries, lightboxes, features, and technology notes. | Meet **Lucia**, the guided tour, and **YogiAI**, a local project-aware assistant. |

Live GitHub data enriches public projects with stars, forks, languages, and update dates. The site remains usable when the API is unavailable. No database, authentication, paid API, or secrets required.

<div align="center">
  <a href="#2-where-things-live">Architecture</a> ·
  <a href="#3-adding-or-editing-a-project">Add a project</a> ·
  <a href="#4-github-api-integration">GitHub integration</a> ·
  <a href="#8-design-notes">Design notes</a>
</div>

---

## 1. Run it locally

```bash
unzip nexora.zip && cd nexora
npm install
npm run dev          # http://localhost:5173
npm run build        # production build -> dist/
npm run preview      # serve dist/ locally
npm run typecheck    # optional: tsc --noEmit
npm run check:data   # validates src/data/projects.json (also runs before every build)
```

Requires Node 20.19+ (Node 22 recommended).

## 2. Where things live

```
src/data/projects.json   <- YOUR project catalogue (the primary source of truth)
src/data/profile.ts      <- your name, bio, timeline, social links, site switches
src/data/categories.ts   <- category names / order
src/services/github.ts   <- public GitHub REST client (cache + rate-limit handling)
src/services/yogiai/     <- YogiAI engine + provider interface
src/components/          <- UI building blocks (Lucia, tour, cards, gallery...)
src/sections/            <- home sections + the directory
src/pages/               <- route pages
src/styles/              <- design tokens + CSS
public/images/projects/  <- generated covers (+ put project screenshots here)
docs/source-screenshots/ <- the 10 repo-list screenshots you supplied (reference only)
```

## 3. Adding or editing a project

Open `src/data/projects.json` and add an object to `projects`. The **order of the array is the fallback "newest first" order** (the entries are in the order of your GitHub list). Minimal entry:

```json
{
  "slug": "my-new-app",
  "repo": "my-new-app",
  "name": "My New App",
  "category": "web",
  "appType": "web",
  "tags": ["TypeScript", "React"],
  "summary": "One sentence that appears on the card.",
  "description": "A longer paragraph for the project page.",
  "featured": false,
  "visibility": "public",
  "liveDemo": "",
  "screenshots": [],
  "features": ["Feature one", "Feature two"]
}
```

| Field | Notes |
| --- | --- |
| `slug` | URL: `/projects/<slug>`. Lowercase letters, digits, dashes. Must be unique. |
| `repo` | Exact GitHub repository name (this is how live GitHub data is matched). |
| `category` | `ai-ml`, `web`, `iot`, `security-tools`, `python-automation`, `dsa`, `academic`, `games-creative`, `other` |
| `appType` | `web`, `desktop`, `mobile`, `hardware`, `script`, `extension`, `notebook`, `notes`, `game`, `other`. Web projects show a disabled "Live demo not configured" button on their page until a URL is set. |
| `tags` | Technologies. They power the technology filter (first one is usually the main language). |
| `featured` | `true` puts it in the Featured section. |
| `visibility` | `"private"` hides the GitHub button (shows "Private repo"). |
| `badge` | Optional highlight, e.g. `"Winner · SuPrathon 2K25"`. |
| `problem`, `objectives[]`, `howItWorks[]`, `challenges[{challenge,solution}]`, `future[]` | Optional. Sections only appear when filled in; otherwise the page says they are not documented yet. Only write what is true. |
| `links` | Extra buttons: `[{ "label": "Demo video", "url": "https://..." }]` |
| `snapshot` | `{stars, forks}` fallback shown only when GitHub is unreachable. |

### Add live-demo URLs
Set `"liveDemo": "https://your-site.netlify.app"` on a project. That is all: the **Live demo** button then appears on its card and page, and YogiAI starts listing it. An empty string hides the button. Only `http(s)` URLs are accepted (the build fails on a malformed URL). No demo URL has been invented — all 96 are currently empty.

### Add screenshots
1. Put images in `public/images/projects/<slug>/` (e.g. `1.png`, `2.png`).
2. List them in the project: `"screenshots": ["/images/projects/<slug>/1.png", "/images/projects/<slug>/2.png"]`.

The first image becomes the card thumbnail; all of them appear in the gallery with a click-to-expand lightbox. `npm run check:data` fails if a listed file is missing. **Until you add screenshots, each project shows its generated artwork** (see "Generated covers" below); it is clearly labelled "illustrative artwork — not a screenshot" on the project page. Real screenshots always take priority over the artwork.

### Generated covers (all 96 projects)

Every project has two original illustrations in `public/images/projects/<slug>/`: `cover-{480,960,1600}.webp` (card + gallery) and `blueprint-{480,960,1600}.webp` (second gallery image). They are referenced by `cover` / `artwork` in `projects.json` and served with `srcset`/`sizes`, lazy-loading and fixed dimensions (about 9 MB for all 576 files).

**How they were made:** drawn in code, not by an AI image model (none was available in the build environment). `scripts/generate-covers.mjs` has a library of ~60 line-art glyphs, maps each project to the glyph matching its real topic (e.g. `blood-cancer-*` → cell, `smartattend-rfid-esp32` → RFID, `bellman-ford-flight-planner` → flight route) and seeds layout, background pattern, mirroring and light position from the slug, so no two images are identical. Text on the images (name, category, first tag) comes from `projects.json`.

Regenerate after editing projects or the glyph mapping (needs `npm i -D sharp`):

    node scripts/generate-covers.mjs --write-data
    node scripts/generate-covers.mjs --only=<slug>   # one project

### Portfolio link
Set `VITE_PORTFOLIO_URL` (see `.env.example`) or edit `PROFILE.links.portfolio` in `src/data/profile.ts`. Empty = no Portfolio link is shown.

### Site switches (`src/data/profile.ts`, `SITE`)
- `includeUncuratedRepos` — public GitHub repos that are not in `projects.json` appear automatically under *Other* with GitHub's own description and an "Auto-discovered" badge. Set `false` to show only curated entries.
- `showPrivateProjects` — private repos from your screenshots are listed (without a GitHub link). Set `false` to hide them.

## 4. GitHub API integration

`src/services/github.ts` calls the **public** REST API for `yogendra-08` (`VITE_GITHUB_USERNAME`) and merges the result on top of `projects.json`. Local data always wins for descriptions, categories, featured flags and demo links; GitHub supplies stars, forks, language, updated date, default branch and URL.

- Cached in `localStorage` for 1 hour; stale cache is used if the API fails.
- Unauthenticated limit is 60 requests/hour per visitor IP; rate limits are detected and explained in the UI with a Retry button.
- Loading, live, cached, stale and unavailable states are shown in a small status line; **the site is fully usable without the API**.
- Private repos are not returned by the public API, so they keep their curated data.
- **No token is used or supported.** Anything in frontend code is public. If you ever need higher limits, put a token in a server-side Netlify Function, never in `VITE_*` variables.
- In dev, the console lists curated `repo` names that GitHub did not match (typos / renames).

## 5. Lucia (guide) and the tour

Seven steps: welcome → homepage → categories → search & filters → project details (opens a featured project) → about → contact. Each step highlights its element, shows a tooltip with Next / Back / Skip, and navigates between pages as needed. The tour never blocks the site (the dimmed backdrop ignores pointer events), works on mobile as a bottom sheet, supports keyboard (←, →, Esc), auto-starts on a first visit and remembers completion in `localStorage` (`nexora.lucia.tour.v1`). Restart it from Lucia's portrait (bottom-left) or the footer. Tour copy: `src/hooks/useTour.tsx`. Lucia's portrait is your supplied illustration, cropped to `public/lucia/lucia-avatar-{128,256,384}.webp` (round avatar: dock, tour steps 2–7) and `lucia-bust-{360,720}.webp` (larger bust: dock menu header and tour step 1). All appearances go through `src/components/Lucia.tsx` and `src/styles/lucia.css`; to swap her again, replace those WebP files (same names) or re-run a crop of your source image. The tour's text and 7 steps are unchanged.

## 6. YogiAI (local assistant)

Rule-based intent matching plus keyword retrieval over `projects.json` and `profile.ts`. It can summarise a project, list technologies/features, filter by technology or category ("show my Python projects", "projects using react and firebase"), list featured / most-starred / newest projects, report which projects have live demos, and tell you about Yogendra. On a project page it answers contextual questions ("What technologies does this project use?"). It says so when the data does not contain an answer and **politely declines unrelated questions**. The UI states clearly that it is a local prototype and not a generative AI model.

To plug in a real LLM later, implement the `AssistantProvider` interface (`src/services/yogiai/types.ts`) — e.g. calling a Netlify Function that holds your API key — and return it from `getProvider()` in `provider.ts`. The chat UI does not change.

## 7. Deploy to Netlify

**From Git (recommended)**
1. Push this folder to a GitHub repo named `nexora`.
2. Netlify → *Add new site* → *Import an existing project* → pick the repo.
3. Settings are read from `netlify.toml` (build `npm run build`, publish `dist`, Node 22). Nothing to change.
4. Optional: *Site configuration → Environment variables* → add `VITE_PORTFOLIO_URL`. Redeploy.

**Drag & drop**: run `npm install && npm run build`, then drop the `dist/` folder onto https://app.netlify.com/drop.

SPA routing: `netlify.toml` contains `/* → /index.html (200)`, so direct visits and refreshes on `/projects/<slug>` work. Hashed assets get immutable caching and basic security headers are set.

## 8. Design notes

Glossy near-black surfaces, warm-white wide display type (Archivo, expanded width) with red Instrument Serif italic accents, a single signal-red accent light (all colours live in `src/styles/tokens.css`), hairline borders, 2–4 px radii, Inter Tight for body and JetBrains Mono for labels. This theme is derived from the direction described for your portfolio, not copied from it (the live site could not be rendered here). Fonts load from Google Fonts with system fallbacks. Animations are CSS-only (entrance, scroll reveal, hover, gallery/lightbox, tour, chat) and are disabled under `prefers-reduced-motion`.

## 9. Known limitations

- Project covers are illustrative, code-generated artwork, not AI-generated images and not screenshots (see section 3).
- The visual theme is derived from the design direction you described (glossy black, wide white display type, red serif accents, red accent light). The live portfolio at yogi08-portfolio.netlify.app could not be opened or rendered from the build environment, so its exact palette, fonts and effects were not inspected. Colours live in `src/styles/tokens.css` and are easy to retune.
- `npm install` / `npm run build` could not be run in the build environment (no network). The app was verified via an esbuild bundle in a headless browser instead; run `npm install && npm run build` locally before deploying.
- Your screenshots show repository **lists**, not the projects' own UIs, so they cannot serve as project thumbnails. Real screenshots need to be added per project (section 3); generated cover art is used until then.
- Repository names/descriptions were transcribed from the screenshots. Descriptions that were truncated with "…" are kept as far as they were visible and not completed. A few names may differ slightly from GitHub (check the dev-console hint). Star counts in `snapshot` are only an offline fallback.
- Dates were not transcribed; "newest/oldest" uses the order of your GitHub list until the API supplies real `updated_at` values.
- Your list ended at `mini-portfolio-generator-flask` in the screenshots; anything below it appears via the GitHub API as auto-discovered repositories.
- No Framer Motion, Tailwind, Lucide or React Router: the same effects are done with CSS, plain CSS design tokens, inline SVG icons and a ~60-line History-API router, to keep dependencies minimal (React + Vite + TypeScript only).
