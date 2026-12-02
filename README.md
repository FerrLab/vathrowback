<p align="center">
  <img src="apps/api/docs/logo.svg" alt="VATSIM Recap" width="640">
</p>

<p align="center">
  <strong>VATSIM Recap</strong>: every pilot's and controller's year on the VATSIM network, replayed.
</p>

---

This repository holds both halves of VATSIM Recap:

| Path | What | Stack | In production |
| --- | --- | --- | --- |
| [`apps/api`](apps/api) | API, queues and Filament admin panel | Laravel 13, PHP 8.4 | <https://api.vatrecap.ferrlab.com> |
| [`apps/web`](apps/web) | The recap web app members use | React 19, Vite 8 | <https://vatrecap.ferrlab.com> |

It's a [pnpm workspace](https://pnpm.io/workspaces): one `pnpm-lock.yaml` for both apps, and scripts at the root that run in either app. Each app's README covers its own details.

> **About the name.** The product was called VATSIM Throwback until the 2026 edition. Members now see "Recap" everywhere, but the code keeps the old word: the repository, the `Throwback` model and table, the `/api/throwback` endpoints and `THROWBACK_YEAR`. In the code and in these READMEs, a "throwback" is one member's recap for one year.

## Requirements

- PHP 8.4 and Composer 2 (see [`apps/api`](apps/api/README.md#requirements) for extensions)
- PostgreSQL and Redis, running on your machine
- Node.js 22 or newer
- pnpm 10: run `corepack enable` once and the version pinned in `package.json` is used

## Getting started

```bash
git clone https://github.com/FerrLab/vathrowback.git
cd vathrowback
pnpm run setup
pnpm dev
```

`pnpm run setup` runs the API's `composer setup` (PHP and pnpm dependencies, `.env`, app key, migrations, assets). It needs a PostgreSQL database called `vatrecap` to exist first: see [Getting started](apps/api/README.md#getting-started) in the API README, which also has a note for Windows.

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

GitHub Actions checks each app, only when that app's files (or the workspace files) change:

- `api`: Pint and the Pest tests
- `web`: ESLint, TypeScript and the production build

## Releases

Every push to `main` builds two Docker images and pushes them to FerrLab's registry. The workflow is [`cd`](.github/workflows/cd.yml).

| Image | What it runs | Built from |
| --- | --- | --- |
| `registry.ferrlab.com/vatrecap-frontend` | The web app, as a static site on nginx | [`apps/web/Dockerfile`](apps/web/Dockerfile) |
| `registry.ferrlab.com/vatrecap-backend` | The API, admin panel, queues and scheduler, on FrankenPHP | [`apps/api/Dockerfile`](apps/api/Dockerfile) |

Each build is pushed under two tags:

- `latest` always points at the newest build of `main`.
- The short commit SHA (its first seven characters, for example `a722534`) never moves. Deploy this tag to pin a release or to go back to an older one.

The workflow publishes images; it does not deploy them. Whatever runs the containers has to pull the new tag.

What the workflow needs, in the repository's **Settings → Secrets and variables → Actions**:

| Name | Kind | Purpose |
| --- | --- | --- |
| `REGISTRY_USERNAME`, `REGISTRY_PASSWORD` | Secrets | Login for `registry.ferrlab.com` |
| `VITE_API_URL` | Variable (optional) | Replaces the API address compiled into the web app, which is `https://api.vatrecap.ferrlab.com/api` |

Other things to know:

- A pull request that changes a Dockerfile, a lock file or the workflow builds both images without pushing them, so a broken image is caught before the merge.
- You can start the workflow by hand from the **Actions** tab. It only pushes when run on `main`.
- It does not wait for the `api` and `web` checks. Keep changing `main` through checked pull requests.
- The images are built for `linux/amd64`.

To build an image yourself, run from the repository root (both Dockerfiles need the lockfile that lives there):

```bash
docker build -f apps/web/Dockerfile -t vatrecap-frontend .
docker build -f apps/api/Dockerfile -t vatrecap-backend .
```

Both containers serve plain HTTP on port 8080 and expect a reverse proxy in front of them for TLS. Each app's README says how to run its image: [web](apps/web/README.md#deployment) and [API](apps/api/README.md#deployment).

## Data and credits

- Flight and ATC data is provided by [StatSim](https://statsim.net). StatSim only records flights that have a flight plan, so flights flown without one are not counted.
- Airport data is provided by [OurAirports](https://ourairports.com) (public domain).
- VATSIM Recap is an independent project by [FerrLab](https://ferrlab.com). It is not affiliated with or endorsed by VATSIM, whose name is used only to say which network the data is about. The app shows FerrLab's mark, never VATSIM's logo.

The site shows these credits in its footer, and has a privacy policy (`/privacy`) and terms of service (`/terms`).
