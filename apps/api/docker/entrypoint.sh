#!/bin/sh
# Runs before every command of the backend image (web server, Horizon, scheduler).
set -e

# Cache the configuration, routes and views with the environment this container was given.
# It has to happen here, not in the build: the image does not know its database or its key.
php artisan optimize

# Opt in on exactly one container (the web one), so two never migrate at the same time.
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    php artisan migrate --force
fi

exec "$@"
