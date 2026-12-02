<p align="center">
  <img src="apps/api/docs/logo.svg" alt="VATSIM Recap" width="640">
</p>

<p align="center">
  <strong>VATSIM Recap</strong>: every pilot's and controller's year on the VATSIM network, replayed.
</p>

---

This repository holds both halves of VATSIM Recap (<https://vatrecap.ferrlab.com>):

| Path | What | Stack |
| --- | --- | --- |
| [`apps/api`](apps/api) | API, queues and Filament admin panel | Laravel 13, PHP 8.4 |
| [`apps/web`](apps/web) | The recap web app members use | React 19, Vite 8 |

It's a [pnpm workspace](https://pnpm.io/workspaces): one `pnpm-lock.yaml` for both apps, and scripts at the root that run in either app. Each app's README covers its own details.

> **About the name.** The product was called VATSIM Throwback until the 2026 edition. Members now see "Recap" everywhere, but the code keeps the old word: the repository, the `Throwback` model and table, the `/api/throwback` endpoints and `THROWBACK_YEAR`. In the code and in these READMEs, a "throwback" is one member's recap for one year.

## Requirements

- PHP 8.4 and Composer 2 (see [`apps/api`](apps/api/README.md#requirements) for extensions)
- Node.js 22 or newer
- pnpm 10: run `corepack enable` once and the version pinned in `package.json` is used

## Getting started

```bash
git clone https://github.com/FerrLab/vathrowback.git
cd vathrowback
pnpm run setup
pnpm dev
```

`pnpm run setup` runs the API's `composer setup` (PHP and pnpm dependencies, `.env`, app key, SQLite migrations, assets). On Windows, read the note in the [API README](apps/api/README.md#getting-started) first.

`pnpm dev` starts the API at <http://localhost:8000> (with its queue worker and Vite) and the web app at <http://localhost:8080>, which calls the local API.

## Scripts

Run these from the repository root:

| Command | What it does |
| --- | --- |
| `pnpm dev` | API, queue worker, API assets and web app together |
| `pnpm dev:web` | Only the web app |
| `pnpm logs` | Tail the API logs with Pail (not on Windows) |
| `pnpm build` | Build both apps |
| `pnpm lint` | Pint (check only) and ESLint |
| `pnpm typecheck` | TypeScript check of the web app |
| `pnpm test` | API tests (Pest) |

To run a script in one app, use `pnpm --filter @vathrowback/api <script>` or `pnpm --filter @vathrowback/web <script>`.

## CI

GitHub Actions runs per app, only when that app's files (or the workspace files) change:

- `api`: Pint and the Pest tests
- `web`: ESLint, TypeScript and the production build

## Data and credits

- Flight and ATC data is provided by [StatSim](https://statsim.net). StatSim only records flights that have a flight plan, so flights flown without one are not counted.
- Airport data is provided by [OurAirports](https://ourairports.com) (public domain).
- VATSIM Recap is an independent project by [FerrLab](https://ferrlab.com). It is not affiliated with or endorsed by VATSIM, whose name is used only to say which network the data is about. The app shows FerrLab's mark, never VATSIM's logo.

The site shows these credits in its footer, and has a privacy policy (`/privacy`) and terms of service (`/terms`).
