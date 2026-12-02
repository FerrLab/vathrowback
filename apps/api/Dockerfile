# syntax=docker/dockerfile:1

# The API and admin panel, served by FrankenPHP.
# Build it from the repository root, where the pnpm lockfile is:
#   docker build -f apps/api/Dockerfile -t vatrecap-backend .
#
# One image, three jobs. The default command serves HTTP on port 8080; run the same image
# with another command for the queues and the scheduler:
#   php artisan horizon          the queues
#   php artisan schedule:work    the daily StatSim download and Horizon's metrics
#
# The containers need a database and Redis. Redis holds the cache, the queues and the lock
# that keeps two containers from migrating at once (see docker/entrypoint.sh).

# 1. PHP with the extensions the app needs. Stages 2 and 4 both start here, so Composer
#    checks the lock file against the same PHP that runs in production.
#    intl, zip and bcmath: Laravel and Filament. pcntl and redis: Horizon.
#    pdo_mysql and pdo_pgsql: either database (SQLite is built in).
FROM dunglas/frankenphp:1-php8.4 AS base
RUN install-php-extensions bcmath intl opcache pcntl pdo_mysql pdo_pgsql redis zip \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY apps/api/docker/php.ini "$PHP_INI_DIR/conf.d/zz-recap.ini"
WORKDIR /app

# 2. PHP dependencies. The lock files go in first, so this layer is reused until they change.
FROM base AS vendor
ENV COMPOSER_ALLOW_SUPERUSER=1
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
COPY apps/api/composer.json apps/api/composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist --no-scripts --no-autoloader
COPY apps/api ./
# Composer's post-autoload-dump scripts run here too: package discovery and Filament's assets.
RUN composer dump-autoload --no-dev --optimize --no-interaction

# 3. CSS and JavaScript of the admin panel and login pages.
#    Tailwind reads Blade views inside vendor/, so this stage builds on top of stage 2.
FROM node:22-slim AS assets
WORKDIR /repo
RUN corepack enable
# Every workspace member is listed in the lockfile, so pnpm needs both package.json files.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter "@vathrowback/api..."
COPY --from=vendor /app apps/api
RUN pnpm --filter "@vathrowback/api" build

# 4. The image that runs.
FROM base
COPY --from=vendor /app /app
COPY --from=assets /repo/apps/api/public/build /app/public/build
COPY --chmod=755 apps/api/docker/entrypoint.sh /usr/local/bin/recap-entrypoint

# What the container is: production, logging to the console, plain HTTP on port 8080 behind a
# reverse proxy that ends TLS. The proxy's X-Forwarded-* headers are believed when it connects
# from a private network address, never from a public one (see config/trustedproxy.php).
# The sessions, the cache and the queues are in Redis: the cache holds the migration lock, and
# Horizon only works the Redis queues. Override any of these at run time.
ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    TRUSTED_PROXIES=private_ranges \
    SESSION_DRIVER=redis \
    CACHE_STORE=redis \
    QUEUE_CONNECTION=redis \
    SERVER_NAME=:8080

# The server runs as a normal user: give it the folders it writes to, and nothing else.
# /data and /config are where Caddy keeps its state and Tinker its history.
RUN mkdir -p storage/app/private storage/framework/cache/data storage/framework/sessions \
        storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache database /data /config

USER www-data
EXPOSE 8080

# No HEALTHCHECK here on purpose: the queue and scheduler containers run this same image
# without a web server, and would be reported unhealthy. Probe GET /up on the web container.
ENTRYPOINT ["recap-entrypoint"]
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
