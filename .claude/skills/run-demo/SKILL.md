---
name: run-demo
description: Start the TS2I Docker stack and get the public Cloudflare tunnel URL to show the client — plus restart, rebuild-after-change, reset and troubleshooting. Use when asked to run the site, show the demo, get the live/public link, restart or rebuild the containers, or when the tunnel URL stopped working.
---

# Run the demo

## Start (or rebuild after a code change)
```bash
cd C:/Projects/TS2I
ls docker-compose.override.yml || cp docker-compose.override.yml.example docker-compose.override.yml
docker compose up -d --build
docker compose ps                        # postgres/backend/frontend should be "healthy"
```
Docker Desktop must be running (`"C:\Program Files\Docker\Docker\Docker Desktop.exe"`), and so must
Verdaccio on :4873 (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4873/` → 200) — the
override routes npm through it.

## The public URL
```bash
docker logs ts2i-tunnel 2>&1 | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1
```
Verify before sending it:
```bash
U=<url>; curl -s -o /dev/null -w "%{http_code}\n" $U/fr ; curl -s $U/api/health
curl -s $U/fr | grep -c '<h1'                 # > 0 = server-rendered through the tunnel
node tools/visual-qa/smoke.mjs $U             # 24-step e2e; then delete its quote from Demandes
```
Give the client: `<url>/fr` (site), `<url>/fr/admin` (admin — share credentials separately, never in
the same message as the link).

**The URL changes every time `ts2i-tunnel` restarts** (Docker Desktop restart, reboot,
`docker compose up` recreating it). Get the new one with the command above. A fixed URL = named
tunnel, roadmap R5.

## Common operations
| Need | Command |
|---|---|
| Rebuild only the site after frontend changes | `docker compose up -d --build frontend` |
| Rebuild the API after backend changes | `docker compose up -d --build backend` |
| New tunnel URL without rebuilding | `docker compose restart cloudflared` |
| Logs | `docker compose logs -f backend` / `frontend` / `cloudflared` |
| Reset demo content to the seed | `cd backend && npm run seed` (DB on 127.0.0.1:5544) |
| Wipe everything (DB + uploads) | `docker compose down -v && docker compose up -d --build` |
| Stop | `docker compose down` |

## Troubleshooting
- **`npm error Exit handler never called!` during build** — a lockfile entry points at a registry the
  container can't reach (`localhost:4873`). Normalise the lockfile (see `verify-build` trap 8). The
  Dockerfiles set `replace-registry-host=always`, so this should not recur.
- **`ERR_SSL_CIPHER_OPERATION_FAILED` / bad record MAC** — this machine's NIC bug; make sure the
  override file exists and Verdaccio is up. Re-running the build often succeeds (npm caches progress).
- **Tunnel pages are client-rendered / 404 page returns 200** — `trustProxyHeaders` in
  `frontend/src/server.ts` is missing a forwarded header the proxy sends (see `verify-build` trap 4).
- **Site and tunnel dead, every `ts2i-*` container `Exited` at the same time** (137 for node, 0 for
  postgres/cloudflared) — Docker Desktop was shut down or restarted (PC sleep, update); seen
  2026-11-06 despite `restart: unless-stopped`. `docker compose up -d` (no rebuild needed), then read
  the **new** tunnel URL — the old one is gone for good.
- **Tunnel URL returns 502/1033** — the frontend isn't healthy yet (`docker compose ps`), or the tunnel
  is from a previous run. Wait for `healthy`, re-read the URL.
- **Page renders but "Host not allowed" / client-side only** — the hostname isn't in `ALLOWED_HOSTS`
  (frontend env). Quick tunnels are covered by `*.trycloudflare.com`.
- **Ports busy** — host dev processes on 3700/4700 (`node dist/main`, `server.mjs`) collide with the
  containers. Stop them first.
- **Admin login fails on a fresh DB** — credentials come from `ADMIN_EMAIL`/`ADMIN_PASSWORD` in
  `docker-compose.yml` (defaults `admin@ts2i.tn` / `ChangeMe!2026`), applied only when the seed creates
  the user.
