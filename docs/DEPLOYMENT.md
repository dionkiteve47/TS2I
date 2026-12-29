# Deployment — production plan

**Status (2026-11-06): prepared, not deployed.** The domain and the server are not chosen yet
(`STATE.md` → owed). Until then the client sees the demo through the Cloudflare quick tunnel
(`LOCAL-STACK.md`). The production files mirror BIS's live, verified setup (bistunisia.com).

## Shape
```
Internet ─▶ Caddy :80/:443 (auto Let's Encrypt, www → apex, security headers, CSP)
               └─▶ ts2i-frontend :4700 (SSR + /api,/uploads proxy) ─▶ ts2i-backend :3700 ─▶ postgres
```
Same compose file plus an overlay: `docker-compose.prod.yml` removes the tunnel (`profiles:
["disabled"]`), unpublishes every container port except Caddy's, takes secrets from `.env.prod`, and
sets `ALLOWED_HOSTS` / `SITE_URL` / `CORS_ORIGIN` to the real domain.

## First deploy (VPS with Docker)
```bash
git clone <repo> /opt/ts2i && cd /opt/ts2i
cp .env.prod.example .env.prod && chmod 600 .env.prod   # fill DOMAIN, POSTGRES_PASSWORD, JWT_SECRET, ADMIN_*, SMTP_*
# DNS: A records for DOMAIN and www.DOMAIN → the VPS IP (before starting, so Caddy gets certificates)
docker compose --env-file .env.prod -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f caddy backend
```
The backend migrates and seeds the empty database on first boot. **Change the admin password from
the admin UI immediately** (the seed password is only a bootstrap value).

Do **not** copy `docker-compose.override.yml` to the server — it routes npm through this dev
machine's Verdaccio.

## Updates
```bash
git pull && docker compose --env-file .env.prod -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
Migrations apply on boot. The seed never re-runs on a non-empty database.

## Backups (to set up with the server — roadmap R9)
BIS runs a nightly `pg_dump` with 14-day retention (`C:\Projects\BIS\scripts\backup-db.sh`) plus a
verified restore drill; port both when the VPS exists. Uploaded media lives in the `ts2i_uploads`
volume — back it up alongside the dump.

## Checklist before go-live
- [ ] Real contact data, photos and réalisations in place (`STATE.md` → owed)
- [ ] `DOMAIN` set; `ALLOWED_HOSTS`/`SITE_URL` follow from it
- [ ] Strong `POSTGRES_PASSWORD`, `JWT_SECRET` (≥ 48 random chars), admin password changed
- [ ] SMTP tested (a quote request produces both e-mails)
- [ ] `/sitemap.xml` and `/robots.txt` show `https://DOMAIN` URLs
- [ ] Photo credits: placeholder photos removed or `CREDITS.md` kept
