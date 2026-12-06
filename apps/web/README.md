<p align="center">
  <img src="docs/logo.svg" alt="VATSIM Recap" width="640">
</p>

<p align="center">
  <strong>VATSIM Recap 2026</strong>: enter your VATSIM CID and get your year on the network, wrapped up in a few animated slides.
</p>

---

The web app behind VATSIM Recap. A member enters their CID, the app asks the [API](../api) to build their throwback and shows its progress through the queue. Then it plays the recap:

1. **The big picture:** hours online, flights, distance and laps around the Earth
2. **On frequency:** home position, hours by facility, longest ATC session
3. **Your fleet:** most flown types, with the answer to the holding-screen guessing game
4. **Your airports:** home base, departures and arrivals, a map, countries and continents
5. **Your routes:** the #1 route, longest and shortest flights, the route network
6. **Your rhythm:** a heatmap of the year, flights per month, streak, favourite day and hour
7. **Your archetype:** the pilot you turned out to be, and this year against the last
8. **Your logbook:** the year at a glance

Slides without data are skipped (no ATC slide for a member who never controlled). The share studio exports the recap as an image in five sizes and three themes.

Available in English and Portuguese. To see every slide with data and no API, open <http://localhost:8080/?demo>.

## Stack

- React 19, TypeScript 6, Vite 8
- Tailwind CSS 4 and shadcn/ui (Radix), Ubuntu Sans (self-hosted)
- React Router 7, TanStack Query
- d3-geo and world-atlas for the maps, html-to-image for the share images
- No analytics, no cookies and no third-party requests

## Requirements

- Node.js 22 or newer
- pnpm 10 (`corepack enable` installs the version pinned in the root `package.json`)

## Getting started

This app lives in `apps/web` of the [vathrowback monorepo](../../README.md).

```bash
git clone https://github.com/FerrLab/vathrowback.git
cd vathrowback
pnpm install
pnpm dev:web
```

The app runs at <http://localhost:8080>. To run it with a local API, start both with `pnpm dev` from the repository root (see [Configuration](#configuration)). The dev server listens on `::` (all interfaces). If your machine has no IPv6, start it from `apps/web` with:

```bash
pnpm dev --host 127.0.0.1
```

### Scripts

Run these from `apps/web`:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server with hot reload |
| `pnpm build` | Production build in `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |

## Configuration

- **Edition and closing date:** `src/lib/edition.ts`. `THROWBACK_YEAR` sets the year shown everywhere, and `CLOSING_TIME` sets the end of the countdown (currently January 5th, 2027 at 03:00 UTC). Update both for each new edition.
- **API:** `VITE_API_URL` sets the API base URL (see `src/lib/api.ts`). It defaults to `http://localhost:8000/api`, which is where `php artisan serve` runs. To point somewhere else, copy `.env.example` to `.env.local` and change it, for example to `http://vathrowback.test/api` for a Herd site. Set it at build time for production.
- **Translations:** `src/lib/i18n/translations/en.ts` and `pt.ts` hold the shared texts and the pilot archetypes. Each area has its own file in `src/lib/i18n/slices/` (`entry`, `slidesFirst`, `slidesSecond`, `share`), with both languages side by side.
- **Links:** `/?cid=1234567` opens that member's recap (the share studio's "Copy link"). `/?demo` plays a built-in sample, `/?demo&guess=B738` plays it as if B738 had been picked in the holding-screen game, and `/?demo=holding` shows the holding screen.

## Project structure

```text
src/
  pages/Index.tsx                    landing, holding screen and replay: fetch and polling
  pages/Legal.tsx                    privacy policy and terms of service
  components/throwback/
    Landing.tsx                      CID entry
    HoldingScreen.tsx                queue, progress and the guessing game
    ThrowbackViewer.tsx              replay shell: intro, slide navigation, share
    slides/                          one file per slide, index.ts decides which ones play
    share/                           share studio and the image cards
    WorldMap.tsx                     maps drawn from airport coordinates
    primitives.tsx                   buttons, icons and layout shared by every screen
    Brand.tsx                        the logo
    SiteFooter.tsx                   data credits and links to the legal pages
  components/ui/                     shadcn/ui components
  types/throwback.ts                 the API response, field by field
  lib/edition.ts                     edition year and closing date
  lib/demo.ts                        sample throwback for ?demo
  lib/format.ts                      numbers, durations and dates
  lib/i18n/                          translations and language provider
  index.css                          theme: palette, fonts and the tb-* utilities
```

The pilot archetypes are chosen by the API (`ArchetypeResolver`); their names and descriptions are in the translations. A new archetype needs both.

## Opening and closing the site

Before it shows anything, the app asks the API whether the site is open (`GET /api/site`, see `src/lib/site.ts` and `SiteGate.tsx`). The staff move that switch in the admin panel, under **Public site**.

- **Closed:** visitors get the "under construction" screen (`UnderConstruction.tsx`): cranes and excavators at work, and a link to @f3rrl4b on Instagram, where the opening is announced. The screen asks again every minute and opens the site by itself when the switch goes back on.
- **Open,** or when the API cannot be reached: the site works as usual. Only a clear "closed" from the API closes it.
- The privacy policy and the terms of service stay reachable either way.
- `/?demo=construction` shows the construction screen without asking the API.

The scene is an SVG in `src/components/throwback/construction/`: the machines are in `machines.tsx`, the picture in `ConstructionScene.tsx` and the motion in `construction.css`. It stands still for people who ask their system for reduced motion.

## The numbers on the landing page

Under the CID form, the landing page says what this year's recaps add up to so far: recaps served, flights replayed and hours on the network.

- The app reads them from the API (`GET /api/totals`, see `src/lib/totals.ts`). The row is `entry/RecapTotals.tsx`.
- Nothing is shown until the first recap of the year is delivered, or when the API cannot be reached.

## The invitation at the end

The last slide ends with one line under its buttons: an invitation to Airspace, FerrLab's platform to run a virtual airline (`slides/AirspaceInvitation.tsx`). It opens `AIRSPACE_URL` (`src/lib/contact.ts`) in a new tab. The texts are in `slidesSecond.ts`, in both languages.

## The estimated wait

While a recap waits in the queue, the app shows two estimates: the pace next to the size of the queue on the landing page ("about 18 s each"), and the time a member's turn should come on the holding screen ("expect further clearance 1542Z").

- Both come from one number, the seconds the queue takes to move one position. The API measures it from the recaps delivered last (`GET /api/throwback/queue/pace`, see "Estimated wait" in the [API README](../api/README.md)).
- `entry/useQueuePace.ts` asks for it, and again every 30 seconds while the screen is open. `lib/pace.ts` makes the request, and `entry/queue.ts` turns the number into the two texts.
- Until the answer arrives, and when the API cannot be reached, the app assumes 30 seconds (`DEFAULT_SECONDS_PER_POSITION`).

## The warning about missing flight data

The source of the flight data was unavailable at times and has no records for those periods. A flight flown in one of them is in no recap. While the recap year has such gaps, the landing page shows a warning across the page, with a **See the dates** link that opens the list of periods (start, end and length, in UTC).

The warning opens with the reason, in bold: the source of flight data was unavailable at times throughout the year. The site does not name the source. The numbers come after it, and the list of periods starts the same way.

- The app reads the gaps from the API (`GET /api/statsim/gaps`, see `src/lib/gaps.ts`). The API works them out from the downloaded flights: see "Gaps at StatSim" in the [API README](../api/README.md).
- The warning is `entry/DataGapsNotice.tsx` and the list is `entry/DataGapsDialog.tsx`.
- Nothing is shown when the year has no gap, or when the API cannot be reached.

## Deployment

`pnpm build` produces a static site in `dist/` that you can host on any static host. Set `VITE_API_URL` to the production API when building, and route every path to `index.html`, because the app uses client-side routing.

### Docker image

Every push to `main` publishes `registry.ferrlab.com/vatrecap-frontend` (see [Releases](../../README.md#releases) in the root README). The image is the built site served by nginx, from [`Dockerfile`](Dockerfile) and [`docker/nginx.conf`](docker/nginx.conf):

```bash
docker run -p 8080:8080 registry.ferrlab.com/vatrecap-frontend:latest
```

- It serves plain HTTP on port 8080 as a normal user (not root). Put a reverse proxy in front for TLS.
- Every path that is not a file answers with `index.html`, so `/privacy`, `/terms` and `/?cid=…` links work.
- Files under `/assets/` have a hash in their name and are cached for a year. The page itself is never cached, so a new release shows up at once.
- `GET /healthz` answers `ok` for health checks.

The API address is compiled into the site, so it cannot be changed with an environment variable when the container starts. It is the build argument `VITE_API_URL`:

- The default is the production API, `https://api.vatrecap.ferrlab.com/api`. The published image calls it.
- To publish an image for another API, set the repository variable `VITE_API_URL` and run the `cd` workflow again. For a local build, pass `--build-arg VITE_API_URL=…`.

The site and the API are on different hosts, so the browser makes cross-origin requests. The API allows them from any origin on `/api/*`.

## Brand, credits and legal pages

- **Logo:** `components/throwback/Brand.tsx` shows VATSIM's own logo, from the two images in `src/assets/brand`: the round "V" mark (`BrandMark`) and a logo with the word "Recap" (`BrandLockup`). The lockup takes the mark by default and the "VATSIM" wordmark with `logo="wordmark"`, which the page headers use; share cards and other tight places keep the mark. The images are shown as they are, never redrawn or recoloured. The favicon (`public/favicon.png`) is the mark at 192 px.
- **Footer:** `SiteFooter` credits VATSIM for the flight and ATC data and OurAirports for the airports, says "Designed by FerrLab" with a link to <https://ferrlab.com>, and links to the two legal pages.
- **Privacy policy and terms of service:** `/privacy` and `/terms`, rendered by `pages/Legal.tsx` from `lib/legal/privacy.ts` and `lib/legal/terms.ts` (both languages in each file). The facts they are written around are in `lib/legal/details.ts`: operator, CNPJ, contact e-mail and governing law.
- **Data deletion date:** `DATA_DELETION_DATE` in `lib/edition.ts` (February 1st after the edition). The privacy policy promises it, so the data has to be deleted on that day.

The legal texts describe what the app does today: no accounts, no cookies for visitors, no analytics, fonts served from our own server. If that changes, update them.
