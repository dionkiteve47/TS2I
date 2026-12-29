# TS2I — API (NestJS + Prisma 7, engine-free via pg adapter).
#
# Single stage on purpose: the container also runs `prisma migrate deploy` and a
# one-time seed at startup, which need the Prisma CLI + ts-node (devDependencies).
# Prisma 7 is engine-free, so there are no native engine binaries to download.
FROM node:22-alpine

WORKDIR /app

# NPM_REGISTRY lets a local mirror be injected at build time. Defaults to the
# public registry, so CI / other machines are unaffected. On this dev machine the
# WSL2 + Realtek NIC path corrupts direct in-container HTTPS registry downloads, so
# builds route through a host-side Verdaccio proxy — see docker-compose.override.yml.
ARG NPM_REGISTRY=https://registry.npmjs.org/
# replace-registry-host=always: see frontend/Dockerfile (lockfiles written via Verdaccio).
RUN npm config set registry "$NPM_REGISTRY" && \
    npm config set replace-registry-host always && \
    if [ "$NPM_REGISTRY" != "https://registry.npmjs.org/" ]; then \
      npm config set maxsockets 3 && npm config set fetch-timeout 600000; \
    fi

# Dependencies first for better layer caching.
COPY package*.json ./
RUN npm install --no-audit --no-fund

# App source (node_modules, dist, generated client and .env are excluded — see .dockerignore).
COPY . .

# Prisma's config reads env('DATABASE_URL'); `generate` and `nest build` never
# connect to the DB, so a placeholder is fine here. The real URL is injected at
# runtime by docker-compose.
ENV DATABASE_URL="postgresql://ts2i:ts2i@localhost:5432/ts2i?schema=public"
RUN npm run prisma:generate && npm run build

ENV NODE_ENV=production
ENV PORT=3700
EXPOSE 3700

# Runs migrate deploy, seeds only a fresh DB, then starts the API.
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
