# TS2I — Technique Solution et Innovation Industriel

Showcase website and content admin for TS2I, Ben Arous (Tunisia): special machines built to a client's
specification, industrial automation, industrial maintenance and laser cutting/engraving.

- Public site in **French** (default), **English** and **Arabic** (right-to-left)
- Every page, project and contact detail is editable from the **admin** — no developer needed
- Angular 21 (SSR) · NestJS 11 · PostgreSQL 16 · Docker Compose · Cloudflare tunnel for previews

## Run it
Requires Docker Desktop.
```bash
cp docker-compose.override.yml.example docker-compose.override.yml   # only on the dev machine (npm proxy)
docker compose up -d --build
```
| | URL |
|---|---|
| Site | http://localhost:4700/fr |
| Admin | http://localhost:4700/fr/admin — `admin@ts2i.tn` / `ChangeMe!2026` (change it) |
| API | http://localhost:3700/api/health |
| Public preview | `docker logs ts2i-tunnel 2>&1 \| grep trycloudflare` |

## Editing the site (for TS2I)
- **Pages** — open a page, open a section, edit the text in each language; the preview updates live.
- **Réalisations** — add a project with photos and its technical sheet; tick "À la une" to show it on
  the home page.
- **Médias** — upload your own photos, then pick them in any image field.
- **Paramètres** — phone, e-mail, address, opening hours, menu, footer, default language.
- **Demandes** — every contact message and quote request.

## For developers
Start with [`CLAUDE.md`](CLAUDE.md) — the map — then [`docs/`](docs/PROJECT-MAP.md).
Demo content to validate with the client is listed in [`docs/STATE.md`](docs/STATE.md).
Photo credits: [`frontend/public/assets/images/CREDITS.md`](frontend/public/assets/images/CREDITS.md).
