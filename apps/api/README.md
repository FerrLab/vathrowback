<p align="center">
  <img src="docs/logo.svg" alt="VATSIM Recap" width="640">
</p>

<p align="center">
  The API and admin panel behind <strong>VATSIM Recap 2026</strong>: a yearly recap of every pilot's and controller's time on the VATSIM network.
</p>

---

This Laravel app builds a "throwback" for a VATSIM CID. It collects the member's flights and ATC sessions for the year, ranks them (top positions, aircraft, airports, routes) and serves the result as JSON to the [web app](../web). Staff can follow and manage throwbacks in a Filament admin panel.

## Stack

- PHP 8.4, Laravel 13, Livewire 4, Volt, Flux
- Filament 5 admin panel at `/admin`
- Laravel Horizon (Redis) for the queues, Fortify for authentication
- Pest 5 for tests, Vite 8 and Tailwind CSS 4 for assets

## Requirements

- PHP 8.4 or newer with the `intl`, `zip`, `pcntl`, `bcmath`, `mbstring`, `xml`, `curl`, `pdo_pgsql` and `redis` extensions (`pdo_sqlite` too, for the tests)
- PostgreSQL
- Redis, for the sessions, the cache and the queues
- Composer 2
- Node.js 22 or newer and pnpm 10 (`corepack enable` installs the version pinned in the root `package.json`)

## Getting started

This app lives in `apps/api` of the [vathrowback monorepo](../../README.md).

`.env.example` holds only what the app needs, and it expects PostgreSQL and Redis on this machine: a database called `vatrecap` that the user `postgres` opens without a password, and Redis on its default port. Create the database, then set the app up:

```bash
git clone https://github.com/FerrLab/vathrowback.git
cd vathrowback/apps/api
createdb -U postgres vatrecap
composer setup
```

`composer setup` installs the PHP and pnpm dependencies (for the whole workspace), creates `.env` from `.env.example`, generates the app key, runs the migrations and builds the assets.

If your PostgreSQL or Redis is somewhere else, copy `.env.example` to `.env` and change the `DB_*` and `REDIS_*` lines before `composer setup`. It keeps a `.env` that already exists.

> **Windows:** Horizon requires the `pcntl` and `posix` extensions, which PHP doesn't have on Windows. Run `composer install --ignore-platform-req=ext-pcntl --ignore-platform-req=ext-posix` before `composer setup`. Horizon and `pail` won't run locally, but the app, the queue worker and the tests do.

To run the API together with the web app, run `pnpm dev` from the repository root. To run the API alone (web server, queue worker, logs and Vite):

```bash
composer dev
```

The app runs at <http://localhost:8000>:

| URL | What |
| --- | --- |
| `/admin` | Filament admin panel (see [Admin panel](#admin-panel)) |
| `/login` | Member login and settings |
| `/api/throwback/{cid}` | Throwback API (see below) |
| `/horizon` | Queue dashboard (needs Redis) |

### Load flights and airports

Throwbacks read flights from the local `statsim_flights` table, so download them before members ask:

```bash
php artisan statsim:download-flights
```

This puts one job per day on the `statsim-downloads` queue, from January 1st of last year to today. The downloads have that queue to themselves, so a long download never holds back the recaps members are waiting for. The jobs are independent: Horizon downloads five days at a time (the single local worker, one), and a day that fails does not stop the others.

Each job fetches its day from StatSim's `Flights/Dates` endpoint in 6-hour windows and stores flights under their StatSim id, so running a day again never duplicates flights. Progress for each day is kept in `statsim_flight_downloads`.

Run the command again at any time. It skips the days that are done and queues all the others, including days a previous run left failed or pending. A day whose job is still waiting or running is never queued twice. Options:

- `--from=2025-06-01 --to=2025-06-30` to choose the days
- `--force` to download days that are already done

The scheduler runs it every day at 00:30 UTC to pick up the previous day. A day takes about 12 seconds (roughly 15,000 flights).

You can do the same from the admin panel: **Data → StatSim coverage** shows a calendar of the days downloaded, queued, failed and missing. **Download flights** queues a range of days, and a click on a day downloads that day again.

#### Gaps at StatSim

StatSim's own records have holes: hours, sometimes weeks, for which it has no flights at all. Nothing can be downloaded for those hours, so **a flight a member flew in a gap is in no recap**. A gap is not a failed download: when StatSim has nothing for a window it answers `404`, and the day is downloaded as far as StatSim has it.

The hours of each day that StatSim has no flights for are kept with the day (`statsim_flight_downloads.empty_hours`, a list of UTC hours from 0 to 23). An hour is empty when no stored flight departed or arrived in it: on VATSIM hundreds of flights do in any hour, and none in an hour StatSim has no flights for. This is read from `statsim_flights`, not asked from StatSim, so it also finds what the 6-hour windows hide: an empty hour inside a window that has flights. Log-on times are no use for this, because StatSim has them inside its gaps too.

- **On the coverage page**, a day with a gap is striped. Its tooltip says which hours are empty, a card says how many hours the year is short of, and **Gaps at StatSim** under the calendar lists every gap with its start, end and length. Hours that follow each other are one gap, also over midnight.
- **On the command line**, `php artisan statsim:gaps` prints the same list for every downloaded day (`--year=2026` for one year).
- **For members**, the landing page of the web app shows a warning across the page while the recap year has gaps, with the exact dates one click away. It reads them from `GET /api/statsim/gaps`.

Every download checks the hours of its day. Days downloaded before the hours were kept have never been checked: `statsim:gaps` checks them first, then lists. Run it once after updating. `--again` checks every downloaded day again. Neither sends a request to StatSim.

A day with a gap counts as downloaded, so `statsim:download-flights` does not queue it again. If StatSim fills a gap later, download those days with `--force`, or click them on the calendar.

#### Airports

The `airports` table (ICAO, name, city, latitude, longitude, altitude in feet, country and continent) is loaded from the [OurAirports](https://ourairports.com/data/) `airports.csv`, which is public domain. The file isn't kept in the repository: the app downloads it.

In the admin panel, open **Data → Airports** and click **Import airports**. A queue job downloads the current file from OurAirports (about 13 MB) and imports it: existing airports are updated, new ones added. The download is deleted afterwards.

The job downloads the file itself, on purpose. A file uploaded in the admin panel would be saved on the web container, and the container that works the queue has a disk of its own.

From the command line:

- `php artisan airports:import` downloads the file and imports it at once, without the queue.
- `php artisan airports:import path/to/airports.csv` imports a file that is already on the disk.

The file is read from `https://davidmegginson.github.io/ourairports-data/airports.csv`, the address OurAirports publishes. Set `OURAIRPORTS_AIRPORTS_URL` to read it from somewhere else.

### Create an admin user

```bash
php artisan tinker --execute="App\Models\User::create(['name' => 'Admin', 'email' => 'you@ferrlab.com', 'password' => bcrypt('change-me')]);"
```

When `APP_ENV=local`, any user can open `/admin`. In other environments, only `@ferrlab.com` addresses can.

### Admin panel

The **dashboard** opens with the **Recap pipeline**, which updates every ten seconds:

- **Four numbers:** recaps in the pipeline, the average time from request to delivery, the average wait before work starts, and what a new request would wait.
- **Where the time goes:** one bar, split by stage.
- **A card for each stage** (received, queued, fetching, building): how many recaps are in it now, the average time a recap spends there, and how long the first one has been waiting. A stage whose first recap has been there for more than ten minutes is marked **Stuck**: that is also when the web app gives up waiting.
- **Delivered:** in the last hour, the last 24 hours and the year.

The averages come from the last 50 delivered recaps. They need the time a recap entered each stage (`queued_at`, `fetching_at`, `building_at`, `delivered_at`), which is recorded from this version on, so they are empty until the first delivery. The stages also count last year's recaps (see [Last year's recap](#last-years-recap)); the wait of a new request counts this year's only, as the web app does.

**Public site**, right under the dashboard, has the switch that opens and closes the web app. While it is off, visitors get an "under construction" screen that sends them to @f3rrl4b on Instagram, instead of the landing page. It takes effect at once for new visits; a page that shows the construction screen opens by itself within a minute of the switch going back on. Only the web app is switched off: the API and the admin panel keep working. A new installation starts open.

Under **Data** in `/admin`:

| Page | What it is for |
| --- | --- |
| Throwbacks | Each member's throwback. The view page shows its stats, flights, ATC sessions and fetch tasks; **Recalculate stats** runs the calculation again |
| Flights | The flights copied into throwbacks, across all members. Filter by CID, year, airport or aircraft, or list the ones without a distance |
| ATC Sessions | The ATC sessions fetched for throwbacks. Filter by CID, year or facility |
| StatSim flights | The raw download, for every member. It has millions of rows, so it has no search box: use the filters (CID, callsign, airport, dates) and **Apply** |
| StatSim coverage | The calendar of downloaded days and the download button |
| Airports | The airports table and its import |

Flights, ATC sessions and StatSim flights are read-only.

#### Where the code lives

Pages and resources only describe what is on screen. What they do is in services, shared with the commands and the queue jobs:

| Service | Does | Used by |
| --- | --- | --- |
| `StatsimDownloadService` | Queues days to download | `statsim:download-flights`, the coverage page |
| `StatsimCoverageService` | Reads the downloaded days as a calendar | The coverage page |
| `StatsimGapService` | Finds the hours StatSim has no flights for, and lists them as gaps | `DownloadStatsimFlightsForDay`, `statsim:gaps`, the coverage page |
| `QueuePaceService` | Measures how fast the queue moves, from the recaps delivered last | `GET /api/throwback/queue/pace` |
| `ThrowbackPipelineService` | Reads the pipeline: recaps and times of each stage, deliveries, the wait of a new request | The dashboard |
| `RecapTotalsService` | Adds up the delivered recaps of a year, with their flights and hours online | `GET /api/totals` |
| `PreviousYearRecapService` | Builds last year's recap for a member who has none, and holds this year's back until the comparison is in | `ThrowbackService`, `ReleaseThrowback` |
| `ThrowbackStatsService` | Stores a throwback's stats. `ThrowbackStatsCalculator` assembles them from one class per section in `app/Services/Stats` | `GenerateThrowbackStats`, `throwback:stats`, **Recalculate stats** |

In `app/Filament`, buttons shared between pages are classes in `Actions/`, table filters in `Filters/`, and `Concerns/ReadOnlyResource` marks a resource as list-only.

## How a throwback is built

1. The frontend calls `POST /api/throwback/{cid}`. A throwback is stored for the current year and `AssembleThrowback` is queued.
2. The year is split into intervals, and a batch of fetch jobs runs on the `statsim` queue:
   - **ATC sessions** come from the StatSim API (`https://api.statsim.net`).
   - **Flights** are read from the `statsim_flights` table, which `statsim:download-flights` fills ahead of time.
3. When the batch finishes, the ranking jobs and `GenerateThrowbackStats` run, and the throwback moves to `done`. The moment is stored in `delivered_at`.
4. The frontend polls `GET /api/throwback/{cid}` until `status` is `done`.

Each CID gets one throwback per year. The year comes from `config/throwback.php`: it's the current year unless `THROWBACK_YEAR` is set in `.env`.

### Stats

`GenerateThrowbackStats` stores one JSON document in `throwbacks.stats`, which the web app reads as-is. `ThrowbackStatsCalculator` builds it from the throwback's flights and ATC sessions:

| Key | What |
| --- | --- |
| `totals` | Time online, airborne and on frequency, flights, distance, airports, countries, continents, active days |
| `atc` | Home position, hours by facility (DEL, GND, TWR, APP, CTR), longest session, busiest month. `null` without ATC sessions |
| `fleet` | Most flown types, aircraft groups, highest cruise |
| `airports` | Home base, top departures and arrivals, continents, coordinates for the map, first-time airports |
| `routes` | Top route, longest and shortest flights, the route network |
| `rhythm` | Activity for each day of the year, flights per month, longest streak, favourite weekday, peak hour (UTC) |
| `airline` | Most used callsign prefix |
| `archetype` | The "pilot archetype" picked by `ArchetypeResolver` |
| `previous` | Last year's totals, when the member has a throwback for that year |

Durations are in seconds, distances in nautical miles (great circle between the airports), altitudes in feet. Countries, continents and distances need the airports table, so import the airports before members create throwbacks. The fields are documented in `apps/web/src/types/throwback.ts`; bump `ThrowbackStatsCalculator::VERSION` when one changes meaning.

To recalculate throwbacks that already exist (after importing airports, or after changing the calculator):

```bash
php artisan throwback:stats          # every finished throwback of the year
php artisan throwback:stats 1234567  # one member
```

### API

| Method | Endpoint | Response |
| --- | --- | --- |
| `GET` | `/api/throwback/{cid}` | The throwback for the current year with its rankings, `stats` and `percentile` (rank by time online), or `404` |
| `POST` | `/api/throwback/{cid}` | `201` and starts building, `409` if it already exists for this year |
| `GET` | `/api/throwback/queue` | This year's throwbacks waiting in the queue |
| `GET` | `/api/throwback/queue/pace` | How fast the queue moves: `{ "seconds_per_position": 18.4, "measured": true, "sample": 20 }`. See [Estimated wait](#estimated-wait). The answer is kept for 30 seconds |
| `GET` | `/api/totals` | What this year's delivered recaps add up to: `{ "year": 2026, "recaps": 12044, "flights": 1566021, "hours_online": 1830412 }`. The web app shows it on its landing page. The answer is kept for five minutes |
| `GET` | `/api/site` | `{ "frontend_enabled": true }`: whether the web app is open (the **Public site** switch). The web app asks this before it shows anything |
| `GET` | `/api/statsim/gaps` | The [gaps at StatSim](#gaps-at-statsim) of the recap year: `{ "year": 2026, "hours": 59, "gaps": [{ "from": "2026-05-01T16:00:00Z", "to": "2026-05-03T20:00:00Z", "hours": 52 }] }`. Times are UTC, and `to` is where the gap ends. The web app warns about them on its landing page. The answer is kept for ten minutes |

Errors are returned as JSON. A non-numeric CID gives `422`.

### Last year's recap

A recap compares the year with the one before: hours, flights and airports, and the airports visited for the first time. That needs the member's recap of last year, so a member who has none gets it built along with this year's.

- **It is queued first**, so its jobs are ahead of this year's and it is normally ready in time. It goes through the same pipeline as any recap.
- **This year's recap waits for it.** A finished recap is held back while last year's is still being built, for three minutes at most, so it is delivered with the comparison in it. After three minutes it goes out without. When last year's recap then arrives, the comparison is added for the member's next visit.
- **Only when last year's flights are all downloaded** (every day of that year on the StatSim coverage page). Otherwise nothing is built: a recap from part of the flights would make the comparison wrong.
- **It doubles the work** for a member without a recap of last year: two recaps are built for one request.
- **Last year's flight hours are less exact.** StatSim drops the position reports of older flights, which is what a flight's time is measured from. Such a flight is timed by the take-off and landing StatSim keeps with it (about two flights in three have both), and counts as two hours otherwise. The numbers of flights and airports are exact.

### Estimated wait

The web app tells a waiting member when their turn should come: their position in the queue times the pace of the queue. The pace is measured from the recaps delivered last, not assumed.

- **What is measured.** `ReleaseThrowback` stores the moment each recap is delivered in `throwbacks.delivered_at`. `QueuePaceService` takes the last 20 delivered recaps and averages the time the queue spent on each one: from the delivery before it to its own delivery.
- **Idle time does not count.** When a recap was asked for after the one before it had been delivered, its time starts at its own request. Hours in which nobody asked for a recap do not slow the estimate down.
- **It is not the time one recap takes.** Several workers run at once, so a busy queue moves faster than that. The pace is what a member's position has to be multiplied by.
- **How many recaps count.** `RECAP_PACE_SAMPLE` (default 20). A small sample follows the load of the moment but jumps around. A large one is steadier and slower to notice a change.
- **While there is nothing to measure.** With fewer than five delivered recaps the answer is the default, 30 seconds, and `measured` is `false`. Recaps delivered before the `delivered_at` column existed do not count, so a fresh deploy starts on the default.

## Queues

The queues are in Redis (`QUEUE_CONNECTION=redis`). The app uses three, named in `App\Support\Queues`:

| Queue | What runs on it | Horizon, in production |
| --- | --- | --- |
| `default` | Everything quick: rankings, stats, the airports import | Up to 10 at a time |
| `statsim` | The fetch jobs of a recap, which ask StatSim for one member's flights and ATC sessions | **Up to 40 at a time** (`HORIZON_STATSIM_PROCESSES`), four of them always ready. See [Sizing](#sizing) |
| `statsim-downloads` | The download of whole days of StatSim flights | **5 at a time** |

`composer dev` and `pnpm dev` run a single `queue:listen` worker on all three (`--queue=default,statsim,statsim-downloads`, in that order of priority), which is enough locally. Use `php artisan queue:monitor redis:default,redis:statsim,redis:statsim-downloads` to see what's waiting. Horizon doesn't run on Windows (it needs `pcntl`). In production, use Horizon, which runs one supervisor per queue (`config/horizon.php`):

```bash
php artisan horizon
```

Also run the scheduler, which takes Horizon metric snapshots every five minutes:

```bash
php artisan schedule:work
```

A new queue needs a supervisor in `config/horizon.php` and a place in the two local worker commands (`package.json` and `composer.json`). `QueuesTest` fails when one is forgotten.

### Clearing the queues

```bash
php artisan recap:clear-queues
```

This empties the three queues and resets what was waiting on them, which removing the jobs alone does not do:

- **Recaps in progress are deleted**, with what they had fetched. Their jobs are gone, so they would never finish, and their members could not ask for a new one.
- **StatSim days marked as queued or downloading are freed.** They go back to "not downloaded" on the coverage calendar (or to what an earlier download had finished), and can be queued again at once.
- **Batches that never finished are removed.**

It first lists what is waiting and asks for confirmation; `--force` skips the question (needed where nobody can answer, such as `docker exec` without `-it`). Finished recaps, downloaded days and failed jobs are not touched. A job that a worker has already started runs to its end.

## Tests and code style

```bash
composer test
```

The tests need neither PostgreSQL nor Redis: `phpunit.xml` gives them an in-memory SQLite database, an in-memory cache and sessions, and a queue that runs each job at once.

```bash
vendor/bin/pint
```

## Configuration

`.env.example` holds only the settings the app cannot run without:

| Variable | Purpose |
| --- | --- |
| `APP_ENV`, `APP_DEBUG`, `APP_URL` | `local`, `true` and `http://localhost:8000` on your machine |
| `APP_KEY` | Encryption key. `composer setup` (or `php artisan key:generate`) fills it in |
| `DB_CONNECTION` and `DB_*` | The PostgreSQL database |
| `REDIS_HOST`, `REDIS_PASSWORD`, `REDIS_PORT` | Redis |
| `SESSION_DRIVER`, `CACHE_STORE`, `QUEUE_CONNECTION` | All `redis` |
| `STATSIM_API_KEY` | StatSim API key, sent as `X-API-Key` (required by the StatSim API) |

Everything else has a working default in `config/`. These are the optional settings you are most likely to want; add them to `.env` when you need them:

| Variable | Purpose |
| --- | --- |
| `STATSIM_FLIGHT_WINDOW_HOURS` | Hours per `Flights/Dates` request when downloading a day (default 6) |
| `THROWBACK_YEAR` | Year new throwbacks cover (defaults to the current year) |
| `RECAP_WEB_URL` | The public site the home page redirects to (defaults to `https://vatrecap.ferrlab.com`) |
| `RECAP_PACE_SAMPLE` | How many of the last delivered recaps the [estimated wait](#estimated-wait) is measured from (default 20) |
| `HORIZON_STATSIM_PROCESSES` | How many fetch jobs of recaps Horizon runs at once in production (default 40). Read [Sizing](#sizing) before raising it |
| `APP_NAME` | Name in page titles and the admin panel (defaults to `VATSIM Recap`) |
| `LOG_CHANNEL`, `LOG_LEVEL` | Where logs go and how much (default: `storage/logs/laravel.log`, `debug`) |
| `SENTRY_LARAVEL_DSN` | Error reporting with Sentry (optional) |
| `TRUSTED_PROXIES` | Addresses a reverse proxy may connect from for its `X-Forwarded-*` headers to be believed: `private_ranges`, a list of addresses or ranges, or `*`. Empty locally; the Docker image sets `private_ranges` (see `config/trustedproxy.php`) |

## Deployment

Every push to `main` publishes `registry.ferrlab.com/vatrecap-backend` (see [Releases](../../README.md#releases) in the root README). The image is built from [`Dockerfile`](Dockerfile): PHP 8.4 on [FrankenPHP](https://frankenphp.dev), with the app, its Composer dependencies and the built assets inside.

### Three processes, one image

Start the image three times, with the same environment and a different command:

| Process | Command | Notes |
| --- | --- | --- |
| Web | none (the default) | API and admin panel, plain HTTP on port 8080 |
| Queues | `php artisan horizon` | |
| Scheduler | `php artisan schedule:work` | Run exactly one |

```bash
docker run --env-file recap.env -p 8080:8080 registry.ferrlab.com/vatrecap-backend:latest
docker run --env-file recap.env registry.ferrlab.com/vatrecap-backend:latest php artisan horizon
docker run --env-file recap.env registry.ferrlab.com/vatrecap-backend:latest php artisan schedule:work
```

All three need the database and Redis to be reachable when they start. Redis holds the sessions, the cache, the queues and the lock that keeps two containers from migrating at once.

### Environment

The image has no `.env` file: every setting comes from the container's environment. It sets these itself, and you can override them:

| Variable | Value in the image | Why |
| --- | --- | --- |
| `APP_ENV`, `APP_DEBUG` | `production`, `false` | |
| `LOG_CHANNEL` | `stderr` | Logs go to the container's output |
| `TRUSTED_PROXIES` | `private_ranges` | The container expects a reverse proxy in front that ends TLS, connecting from a private network address. Narrow it to the proxy's own address or range when you know it |
| `SESSION_DRIVER` | `redis` | Admin sign-ins survive a restart or a second web container |
| `CACHE_STORE` | `redis` | Shared by all the containers. It holds the migration lock (see below) |
| `QUEUE_CONNECTION` | `redis` | Horizon only works the Redis queues |
| `SERVER_NAME` | `:8080` | FrankenPHP's listen address: plain HTTP, no certificates |

You have to provide the rest:

| Variable | Notes |
| --- | --- |
| `APP_KEY` | The same key in all three processes, and never changed afterwards. Create one with `docker run --rm --entrypoint php registry.ferrlab.com/vatrecap-backend:latest artisan key:generate --show` |
| `APP_URL` | The public address of the API: `https://api.vatrecap.ferrlab.com` |
| `DB_CONNECTION` and `DB_*` | `pgsql`, as in `.env.example`. The image has the MySQL driver too |
| `REDIS_HOST`, `REDIS_PASSWORD`, `REDIS_PORT` | The sessions, the cache, the queues and Horizon |
| `STATSIM_API_KEY` | See [Configuration](#configuration) |

### What happens when a container starts

1. `php artisan optimize` caches the configuration, routes and views with the environment the container was given. This takes a few seconds.
2. `php artisan migrate --isolated --force` runs the migrations that are waiting. Every container does this, and `--isolated` makes sure only one of them migrates: it takes a lock in the cache first, and a container that finds the lock taken skips the step. There is nothing to set.
3. The command starts.

Two things follow from step 2:

- A container that skips the step does not wait for the other one to finish. For a moment it can run against a database that is still being migrated, as in any rolling deploy.
- If a container is killed in the middle of a migration, the lock stays for up to an hour and the others keep skipping. Run `php artisan migrate --force` by hand in a running container to finish.

### Sizing

A starting point for each container. The numbers for the queue container are worked out from measurements (below). The others are estimates: check them against real use (`kubectl top pod`) after the first busy day.

| Container | CPU request / limit | Memory request / limit | How many |
| --- | --- | --- | --- |
| Queues (`php artisan horizon`) | 1 / 4 | 6 Gi / 8 Gi | One, or more for more recaps at a time |
| Web (API and admin panel) | 500m / 2 | 512 Mi / 1 Gi | Two or more |
| Scheduler (`php artisan schedule:work`) | 50m / 500m | 128 Mi / 256 Mi | Exactly one |
| Site (`vatrecap-frontend`, nginx) | 50m / 200m | 32 Mi / 128 Mi | Two |

**The queue container.** Its size follows `HORIZON_STATSIM_PROCESSES` (default 40):

- **Memory: 2 Gi, plus 100 Mi for each statsim process.** A worker holds about 50 MB of PHP memory after it starts and does not grow with the flights it reads, and the process around it adds to that. The 2 Gi are for Horizon itself, the ten workers of the `default` queue and the nightly download of flights, whose workers are the heavy ones (up to 512 MB each, five at most).
- **CPU: little.** A statsim worker waits about a second for each answer from StatSim and spends under a millisecond of CPU on it. The CPU goes to the stats jobs and the download of flights.
- **More containers, more capacity.** `maxProcesses` counts for each `php artisan horizon` that runs, so a second container is 40 more statsim processes. It also brings its own workers for the other two queues: with two containers, ten days of flights download at a time, not five.

**What more processes cost outside the container:**

- **StatSim: nothing that holds the number back.** Each process makes one request at a time, and an answer takes about a second: 40 processes are up to 40 requests a second. StatSim has essentially no limit on requests. Only when it is down or slow do fetch jobs fail and recaps get lost, whatever the number of processes.
- **PostgreSQL connections.** One for each worker: 10 + 40 + 5 for each queue container, plus the web containers. `max_connections` has to cover them. PostgreSQL's default is 100; production allows 5000.

**What it buys.** A recap is one request to StatSim for each flight of the member's year, plus twelve for the ATC sessions. A member who flew at least ten times in the year has about 130 flights on average (half of them have fewer than 61), so a recap is about 140 seconds of work, spread over the processes. Forty processes deliver up to about 17 recaps a minute. Ten delivered about 4.

### Things to know

- **Health check:** `GET /up` on the web container. The image has no built-in health check, because the queue and scheduler containers have no web server.
- **No shared disk:** the containers share nothing but the database and Redis. No job reads a file that another container saved, so no volume has to be mounted.
- **User:** the processes run as `www-data`, not root. A mounted volume has to be writable by it.
- **Admin users:** outside the local environment, only accounts with an `@ferrlab.com` e-mail can open the admin panel. Create the first one with the command in [Create an admin user](#create-an-admin-user), run inside the web container (`docker exec -it <container> php artisan tinker --execute="…"`).
- **Horizon dashboard:** `/horizon` is open to any signed-in user.
