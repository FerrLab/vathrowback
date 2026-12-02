<p align="center">
  <img src="docs/logo.svg" alt="VATSIM Throwback" width="640">
</p>

<p align="center">
  <strong>VATSIM Throwback 2026</strong>: enter your VATSIM CID and get your year on the network, wrapped up in a few animated slides.
</p>

---

The web app behind VATSIM Throwback. A member enters their CID, the app asks the [API](../api) to build their throwback and shows its progress through the queue. Then it plays the recap:

- **Control Tower:** most controlled positions, sessions and hours
- **Your Fleet:** aircraft types flown
- **Your Airports:** top departures and arrivals
- **Your Routes:** most flown city pairs
- **Summary:** the year at a glance, with a shareable image

Available in English and Portuguese.

## Stack

- React 19, TypeScript 6, Vite 8
- Tailwind CSS 4 and shadcn/ui (Radix)
- React Router 7, TanStack Query
- html2canvas for the share image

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
- **Translations:** `src/lib/i18n/translations/en.ts` and `pt.ts`.

## Project structure

```text
src/
  components/throwback/   CID form, loading screen, slides, share button
  components/ui/          shadcn/ui components
  lib/edition.ts          edition year and closing date
  lib/i18n/               translations and language provider
  pages/Index.tsx         fetch, polling and slide flow
```

## Deployment

`pnpm build` produces a static site in `dist/` that you can host on any static host. Set `VITE_API_URL` to the production API when building, and route every path to `index.html`, because the app uses client-side routing.
