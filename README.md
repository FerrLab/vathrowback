<p align="center">
  <img src="docs/logo.svg" alt="VATSIM Throwback" width="640">
</p>

<p align="center">
  The API and admin panel behind <strong>VATSIM Throwback 2026</strong>: a yearly recap of every pilot's and controller's time on the VATSIM network.
</p>

---

This Laravel app builds a "throwback" for a VATSIM CID. It collects the member's flights and ATC sessions for the year, ranks them (top positions, aircraft, airports, routes) and serves the result as JSON to the [frontend](https://github.com/FerrLab/vathrowback-frontend). Staff can follow and manage throwbacks in a Filament admin panel.

## Stack

- PHP 8.4, Laravel 13, Livewire 4, Volt, Flux
- Filament 5 admin panel at `/admin`
- Laravel Horizon (Redis) for the queues, Fortify for authentication
- Pest 5 for tests, Vite 8 and Tailwind CSS 4 for assets

## Requirements

- PHP 8.4 or newer with the `intl`, `zip`, `pcntl`, `bcmath`, `mbstring`, `xml`, `curl` and `pdo_sqlite` (or `pdo_mysql`) extensions
- Composer 2
- Node.js 22 or newer and npm
- Redis, if you run the queues through Horizon (production)

## Getting started

```bash
git clone https://github.com/FerrLab/vathrowback.git
cd vathrowback
composer setup
```

`composer setup` installs the PHP and npm dependencies, creates `.env` from `.env.example`, generates the app key, runs the migrations (SQLite by default) and builds the assets.

Start everything for local development (web server, queue worker, logs and Vite):

```bash
composer dev
```

The app runs at <http://localhost:8000>:

| URL | What |
| --- | --- |
| `/admin` | Filament admin panel |
| `/login` | Member login and settings |
| `/api/throwback/{cid}` | Throwback API (see below) |
| `/horizon` | Queue dashboard (needs Redis) |

### Create an admin user

```bash
php artisan tinker --execute="App\Models\User::create(['name' => 'Admin', 'email' => 'you@ferrlab.com', 'password' => bcrypt('change-me')]);"
```

When `APP_ENV=local`, any user can open `/admin`. In other environments, only `@ferrlab.com` addresses can.

## How a throwback is built

1. The frontend calls `POST /api/throwback/{cid}`. A throwback is stored for the current year and `AssembleThrowback` is queued.
2. The year is split into intervals, and a batch of fetch jobs runs on the `statsim` queue:
   - **ATC sessions** come from the StatSim API (`https://api.statsim.net`).
   - **Flights** are read from the `statsim_flights` table, which has to be loaded with that year's StatSim flight data.
3. When the batch finishes, the ranking jobs run and the throwback moves to `done`.
4. The frontend polls `GET /api/throwback/{cid}` until `status` is `done`.

Each CID gets one throwback per year. The year comes from `config/throwback.php`: it's the current year unless `THROWBACK_YEAR` is set in `.env`.

### API

| Method | Endpoint | Response |
| --- | --- | --- |
| `GET` | `/api/throwback/{cid}` | The throwback for the current year with its rankings, or `404` |
| `POST` | `/api/throwback/{cid}` | `201` and starts building, `409` if it already exists for this year |
| `GET` | `/api/throwback/queue` | Throwbacks waiting in the queue |

Errors are returned as JSON. A non-numeric CID gives `422`.

## Queues

`composer dev` runs a single `queue:listen` worker, which is enough locally with `QUEUE_CONNECTION=database`. In production, use Redis and Horizon, which run two supervisors (`default`, and `statsim` for the slow StatSim fetches):

```bash
php artisan horizon
```

Also run the scheduler, which takes Horizon metric snapshots every five minutes:

```bash
php artisan schedule:work
```

## Tests and code style

```bash
composer test
```

```bash
vendor/bin/pint
```

## Configuration

| Variable | Purpose |
| --- | --- |
| `THROWBACK_YEAR` | Year new throwbacks cover (defaults to the current year) |
| `DB_CONNECTION` and `DB_*` | Database (`sqlite` locally) |
| `QUEUE_CONNECTION`, `REDIS_*` | Queues and Horizon |
| `SENTRY_LARAVEL_DSN` | Error reporting with Sentry (optional) |
