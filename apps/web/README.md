<p align="center">
  <img src="docs/logo.svg" alt="VATSIM Throwback" width="640">
</p>

<p align="center">
  <strong>VATSIM Throwback 2026</strong>: enter your VATSIM CID and get your year on the network, wrapped up in a few animated slides.
</p>

---

The web app behind VATSIM Throwback. A member enters their CID, the app asks the [backend](https://github.com/FerrLab/vathrowback) to build their throwback and shows its progress through the queue. Then it plays the recap:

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
- npm (or Bun: the repo also has a `bun.lockb`)

## Getting started

```bash
git clone https://github.com/FerrLab/vathrowback-frontend.git
cd vathrowback-frontend
npm ci
npm run dev
```

The app runs at <http://localhost:8080>. The dev server listens on `::` (all interfaces). If your machine has no IPv6, start it with:

```bash
npm run dev -- --host 127.0.0.1
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Configuration

- **Edition and closing date:** `src/lib/edition.ts`. `THROWBACK_YEAR` sets the year shown everywhere, and `CLOSING_TIME` sets the end of the countdown (currently January 5th, 2027 at 03:00 UTC). Update both for each new edition.
- **API:** the app calls `https://vathrowback.ferrlab.com/api/throwback/...`, set in `src/pages/Index.tsx` and `src/components/throwback/CIDInput.tsx`. To use a local backend, point those URLs at `http://localhost:8000/api/...`.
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

`npm run build` produces a static site in `dist/` that you can host on any static host. Route every path to `index.html`, because the app uses client-side routing.

The project is also connected to [Lovable](https://lovable.dev): changes pushed to `main` show up there, and it can publish the site.
