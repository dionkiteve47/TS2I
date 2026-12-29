# Local stack & client preview

How TS2I runs on a dev machine and how to show it to the client over a temporary public URL.
Production (VPS + Caddy) is `DEPLOYMENT.md`. Shortcut: the `run-demo` skill.

## Docker (the default) — project `ts2i` in Docker Desktop
```bash
docker compose up -d --build                         # build + start everything
docker logs ts2i-tunnel 2>&1 | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1
docker compose ps                                    # health of each container
docker compose logs -f backend                       # API logs (migrate / seed / errors)
docker compose down                                  # stop (add -v to WIPE the database + uploads)
```

| Container | Image | Role | Host port |
|---|---|---|---|
| `ts2i-postgres` | postgres:16-alpine | DB, volume `ts2i_pgdata` | 127.0.0.1:**5544** |
| `ts2i-backend` | `./backend` | NestJS API — migrate + seed-if-empty on boot; volume `ts2i_uploads` | 127.0.0.1:**3700** |
| `ts2i-frontend` | `./frontend` | Angular SSR + `/api` `/uploads` proxy | 127.0.0.1:**4700** |
| `ts2i-tunnel` | cloudflare/cloudflared | quick tunnel → `frontend:4700` | — |

Ports avoid BIS (3300/4500/5432) and ImagineLab (3100/4300/5533/8180), so all three can run at once.
Only the tunnel faces the internet; everything else binds to loopback.

### How it is wired
- **Single origin**: the SSR server proxies `/api` and `/uploads` to `API_URL=http://backend:3700`.
- **SSR uses relative URLs too** — `ServerApiBackend` rewrites them to `API_URL` (see `ARCHITECTURE.md`).
- **`trustProxyHeaders`** (`server.ts`) lists x-forwarded-for/-proto/-host/-port. Angular 21 falls back
  to client-side rendering for any request with an untrusted `X-Forwarded-*` header — and the tunnel
  always sends them. Always verify SSR *through the tunnel* (`curl -s <url>/fr | grep '<h1'`).
- **`ALLOWED_HOSTS=localhost,127.0.0.1,*.trycloudflare.com`** — Angular's SSRF host check accepts `*.`
  suffix wildcards, so any random tunnel subdomain renders.
- **Boot safety** — `backend/docker-entrypoint.sh`: migrate, then seed only when `Page` is empty.
- **npm inside Docker** goes through the host's Verdaccio (`http://host.docker.internal:4873`) via
  `docker-compose.override.yml` (gitignored; `cp docker-compose.override.yml.example
  docker-compose.override.yml`). Delete it on a machine with a healthy network.

### The tunnel URL is ephemeral
A new `https://<random>.trycloudflare.com` every time `ts2i-tunnel` (re)starts — send the client
the current one. For a stable URL: a **named tunnel** (Cloudflare account + a domain on Cloudflare):
`cloudflared tunnel login` → `cloudflared tunnel create ts2i` → route DNS → replace the
`cloudflared` command with `tunnel run --token <TOKEN>` and add the hostname to `ALLOWED_HOSTS`.
Roadmap **R5**.

## Host dev loop (hot reload)
Keep `ts2i-postgres` running, stop the `backend`/`frontend` containers (they hold 3700/4700):
```bash
docker compose up -d postgres && docker compose stop backend frontend cloudflared
cd backend && npm run start:dev           # :3700, reads backend/.env (DATABASE_URL → 127.0.0.1:5544)
cd frontend && npm run dev                # :4200, proxy.conf.json → :3700
```
`ng serve` runs SSR in dev mode on :4200. To test the production server instead:
`npm run build && PORT=4700 API_URL=http://localhost:3700 node dist/frontend/server/server.mjs`.

First-time host setup (this machine's npm SSL bug → Verdaccio):
```bash
cd backend  && npm_config_registry=http://localhost:4873/ npm install && npx prisma generate
cd frontend && npm_config_registry=http://localhost:4873/ npm install
cd backend  && npx prisma migrate dev && npm run seed
```

## Re-seeding
`cd backend && npm run seed` resets every page's sections, the settings and the 8 demo réalisations
to the seed copy. It keeps the admin password, submissions, media and admin-created projects.
