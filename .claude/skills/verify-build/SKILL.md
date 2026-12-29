---
name: verify-build
description: Run the TS2I build/lint/test gauntlet for backend and/or frontend, interpret the result, and check the runtime traps a green build does not catch (zoneless state, SSR browser globals, transfer-cache URLs, Docker env, seeds). Use before reporting any code change as done.
---

# Verify a change

## Commands
Backend (`backend/`):
```bash
npx tsc --noEmit -p tsconfig.json     # fast typecheck
npm run build                         # nest build
npx eslint "{src,test}/**/*.ts"       # lint (prettier included); add --fix for formatting
npx jest                              # unit tests (mail templates, throttler IP)
```
Frontend (`frontend/`):
```bash
npx ng build                          # production build: AOT templates, budgets, SSR bundle
```
A frontend build with **any warning** is not done — unused standalone imports, budgets and template
type errors all surface here. Report the actual exit codes.

## Then run it
```bash
# Docker (what the client sees)
docker compose up -d --build backend frontend && docker compose ps
# or host processes against the dockerised Postgres:
cd backend && npm run build && node dist/main                                  # :3700
cd frontend && PORT=4700 API_URL=http://localhost:3700 node dist/frontend/server/server.mjs
```
Hit the routes you touched (`curl -s localhost:4700/fr/<page> | grep <expected copy>`), read the SSR
log, then use the `visual-qa` skill.

## A green build is NOT evidence for these
1. **Zoneless re-render.** A template reading a plain field assigned inside `subscribe()`/`setTimeout`
   compiles and never updates. Look for `this.x = ` in components; make it a signal.
2. **Browser globals during SSR.** `requestAnimationFrame`, `window`, `matchMedia`, `localStorage`
   in a constructor, field initialiser or **`onDestroy`** (it runs on the server after every render)
   crash the SSR server with `ReferenceError` — the page still builds. Check the SSR process log.
3. **Hydration re-fetch.** If a page flashes from content to a spinner after load, an API URL differs
   between server and browser (the transfer cache keys by URL). Requests must stay relative (`/api/…`).
   Test: `node tools/visual-qa/shoot.mjs <url> out.png --wait=300` should show content, not a spinner.
4. **SSR through a proxy.** Angular 21 serves client-side rendering (200, empty `<app-root>`) for any
   request whose `X-Forwarded-*` headers aren't in `trustProxyHeaders` (`server.ts`). Localhost looks
   fine; the tunnel/Caddy don't. Check: `curl -s <tunnel>/fr | grep -c '<h1'` must be > 0, and
   `<tunnel>/fr/nope` must be 404.
5. **A new env var** must be added to the `environment:` map in `docker-compose.yml` **and**
   `docker-compose.prod.yml`; `docker restart` does not re-read env — `docker compose up -d <svc>`.
6. **Schema change** → `npx prisma migrate dev --name …` and commit the migration; containers only run
   `migrate deploy`. Regenerate the client (`npx prisma generate`) or `tsc` lies about types.
7. **Seed vs live data.** Docker seeds only an empty DB. A changed seed reaches the running demo only
   via `cd backend && npm run seed` (resets page content + demo projects).
8. **Lockfile registry.** Installing on the host through Verdaccio writes `http://localhost:4873/` into
   `package-lock.json`. Normalise before committing:
   `sed -i 's#"resolved": "http://localhost:4873/#"resolved": "https://registry.npmjs.org/#g' package-lock.json`
   (the Dockerfiles also set `replace-registry-host=always`).
9. **Admin field without a control/label** builds fine and shows a raw text box with a de-camel-cased
   key. Check `field-schema.ts` + `FIELD_LABELS`.

10. **Layout at phone width.** A build cannot see a 320px overflow, a fixed element trapped by an
   ancestor's `backdrop-filter`/`transform`, or a 30px tap target. Run
   `node tools/visual-qa/responsive-audit.mjs http://localhost:4700` (0 overflow, 0 warnings).
11. **Native server deps.** `sharp` (image resizer) must stay in `angular.json`
   `externalDependencies`; if `/img/768/assets/images/<file>.webp` answers 302 instead of 200, sharp
   failed to load in that environment (images still work, at full size).

## Report
Commands run + exit codes, what was checked at runtime (pages, languages, admin flows), anything owed
(migration on prod, client content) — then `record-work`.
