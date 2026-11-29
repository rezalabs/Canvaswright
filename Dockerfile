# syntax=docker/dockerfile:1

# Stage 1: build the static export.
#
# The build runs as the unprivileged `node` user the base image provides, so a
# dependency install or a build script cannot write outside the workspace it
# owns. Base images are pinned by version so that a rebuild produces the same
# artifact until the pin is deliberately advanced.
FROM node:26.13.1-alpine AS builder

WORKDIR /home/node/app

# WORKDIR creates the directory as root; hand it to the build user before
# dropping privileges.
RUN chown node:node /home/node/app

ENV NEXT_TELEMETRY_DISABLED=1

# Build-time configuration, passed through to Next.js. Both are optional: with
# no value the site is built for the root path and points its canonical URLs at
# the published GitHub Pages site.
ARG NEXT_PUBLIC_BASE_PATH=
ARG NEXT_PUBLIC_SITE_URL=
ENV NEXT_PUBLIC_BASE_PATH=${NEXT_PUBLIC_BASE_PATH}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

COPY --chown=node:node package.json package-lock.json ./

USER node

RUN npm ci

COPY --chown=node:node . .

RUN npm run build

# Stage 2: serve the export.
#
# nginx-unprivileged runs as an unprivileged user on port 8080 and keeps its
# pid and temporary files under /tmp, which lets the container run with a
# read-only root filesystem. The image needs no capability at all: it binds a
# high port and reads static files.
FROM nginxinc/nginx-unprivileged:1.30-alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder --chown=nginx:nginx /home/node/app/out /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:8080/ || exit 1
