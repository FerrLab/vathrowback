# syntax=docker/dockerfile:1

# The web app as a static site served by nginx.
# Build it from the repository root, where the pnpm lockfile is:
#   docker build -f apps/web/Dockerfile -t vatrecap-frontend .

# 1. Build the site.
FROM node:22-slim AS build
WORKDIR /repo
RUN corepack enable

# Manifests first, so the dependency layer is reused until one of them changes.
# Every workspace member is listed in the lockfile, so pnpm needs both package.json files.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
RUN pnpm install --frozen-lockfile --filter "@vathrowback/web..."

COPY apps/web apps/web

# The API address is compiled into the site, so it is set here and not when the container
# starts. The default is the production API. Pass another one to build for somewhere else,
# e.g. --build-arg VITE_API_URL=http://localhost:8000/api
ARG VITE_API_URL=https://api.vatrecap.ferrlab.com/api
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm --filter "@vathrowback/web" build

# 2. Serve it. This nginx image runs as a normal user and listens on 8080.
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY apps/web/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
