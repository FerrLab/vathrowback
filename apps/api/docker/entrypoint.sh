#!/bin/sh
# Runs before every command of the backend image (web server, Horizon, scheduler).
set -e

# Cache the configuration, routes and views with the environment this container was given.
# It has to happen here, not in the build: the image does not know its database or its key.
php artisan optimize

# Every container migrates when it starts, and --isolated makes sure only one of them does:
# the command first takes a lock in the cache, and a container that finds the lock taken
# carries on without migrating. The cache is Redis (CACHE_STORE in the Dockerfile): all the
# containers share it, and it exists before the first migration, which a lock table inside
# the database would not.
php artisan migrate --isolated --force

exec "$@"
