# TS2I — public site + admin (Angular 21 SSR).
#
# The SSR server (src/server.ts) also reverse-proxies /api and /uploads to the
# backend, so the browser reaches everything on one origin (localhost, the
# tunnel URL or the real domain) with no CORS. Built once, run with node.
FROM node:22-alpine

WORKDIR /app

# NPM_REGISTRY lets a local mirror be injected at build time. On the dev machine
# the WSL2 + Realtek NIC path corrupts direct in-container HTTPS downloads, so
# builds route through a host-side Verdaccio proxy (docker-compose.override.yml).
ARG NPM_REGISTRY=https://registry.npmjs.org/
# replace-registry-host=always: fetch every lockfile entry from $NPM_REGISTRY, even
# ones recorded against another registry (a host install through Verdaccio writes
# localhost:4873 into package-lock.json, which a container cannot reach).
RUN npm config set registry "$NPM_REGISTRY" && \
    npm config set replace-registry-host always && \
    if [ "$NPM_REGISTRY" != "https://registry.npmjs.org/" ]; then \
      npm config set maxsockets 3 && npm config set fetch-timeout 600000; \
    fi

COPY package*.json ./
RUN npm install --no-audit --no-fund

# App source (node_modules, dist, .angular excluded — see .dockerignore).
COPY . .
RUN npm run build

ENV NODE_ENV=production
# Sane defaults so the image also runs standalone; docker-compose overrides these.
ENV PORT=4700
ENV API_URL=http://backend:3700
ENV ALLOWED_HOSTS=localhost,127.0.0.1,*.trycloudflare.com

EXPOSE 4700
CMD ["node", "dist/frontend/server/server.mjs"]
