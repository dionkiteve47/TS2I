# Architecture

## Overview
```
Browser ──https──▶ cloudflared (tunnel) / Caddy (prod)
                          │
                          ▼
              Angular SSR server :4700  (src/server.ts, Express 5)
               ├─ /api/*, /uploads/*  ── reverse proxy ──▶ NestJS :3700 ──Prisma──▶ PostgreSQL
               ├─ /sitemap.xml, /robots.txt (built from /api/pages + /api/projects)
               ├─ static /browser bundles
               └─ everything else ▶ AngularNodeAppEngine (SSR; admin = client-rendered)
```
**One origin.** The browser only ever talks to the SSR server; `/api` and `/uploads` are proxied.
No CORS, no hard-coded backend host — the same build works on localhost, on any
`*.trycloudflare.com` URL and on the real domain.

## Data model (Prisma) — `backend/prisma/schema.prisma`
Human-facing text is `LocalizedString` JSON `{ fr, en, ar }`.

| Model | Purpose | Notes |
|---|---|---|
| `AdminUser` | CMS login | bcryptjs hash; `role` leaves room for multi-user later |
| `Page` | one per public page | `slug` unique, `title`/`seo` JSON, `status`, `order` |
| `Section` | ordered block on a page | `type` + `content` JSON (shape per type), `isVisible`; cascade delete |
| `Project` | a réalisation (case study) | `slug` unique, `category` (machine/automation/maintenance/laser), localized `title/sector/summary/challenge/solution`, `specs[]`, `coverImage`, `gallery[]`, `featured`, `isPublished`, `order` |
| `MediaAsset` | uploaded file | served at `/uploads/<file>` |
| `SiteSetting` | global config, one row per key | identity, localization, navigation, contact, social, footer |
| `ContactSubmission` | form inbox | `kind` contact \| quote, `data` JSON, `status` |

**Why Project is a model, not section content**: réalisations need their own URL, SEO, ordering and
cross-page reuse (home teaser, laser page filtered by trade, full list with filters). Sections only
*query* it (`projectsShowcase`). Pages stay data-driven; the portfolio stays one source of truth.

## Backend modules — `backend/src/modules/*`
`auth`, `pages`, `projects`, `settings`, `media`, `submissions`, `mail` — feature modules registered in
`app.module.ts`. Cross-cutting: global `ValidationPipe` (whitelist), Helmet, CORS allow-list,
`ProxyThrottlerGuard` (120 req/min default; tighter on login + submissions), `trust proxy`.

Boot (`docker-entrypoint.sh`): wait for Postgres → `prisma migrate deploy` → seed **only if `Page` is
empty** (restarts never clobber CMS edits) → `node dist/main`.

## Frontend

### Rendering & hydration
- `outputMode: server`; `app.routes.server.ts` → public routes `RenderMode.Server`, admin `RenderMode.Client`.
- **Zoneless** (Angular 21 default). Change detection runs on signal writes, template events and
  input changes. All component state a template reads is a signal.
- `provideClientHydration(withEventReplay())` + the **HTTP transfer cache**: GET responses fetched
  during SSR are embedded in the page (`<script id="ng-state">`) and replayed by the browser.
  Cache keys are the request URL, so **both sides request the same relative URL** (`API_BASE_URL = ''`).
  On the server, `core/server-api-backend.ts` (an `HttpBackend`, i.e. after the cache has keyed the
  request) rewrites `/api/...` to `API_URL` (the API container). Get this wrong and every page
  re-fetches after hydration: SSR'd content → spinner → content.
- `SettingsService.load()` runs in `provideAppInitializer`: `/` redirects to the **default language,
  which is data** (`localization.defaultLanguage`, FR), and the languages offered to visitors are data
  too (`localization.languages`, read via `SettingsService.languages()`).

### Routing
`/:lang` (guard validates fr/en/ar and sets `<html lang dir>`; a language switched off in the admin
302s to the same path in the default language, except under `/:lang/admin` — D13; runs on every
navigation) → `PageHostComponent` with
`data.slug` for CMS pages, `ProjectDetailComponent` (slug via `withComponentInputBinding`) for case
studies, lazy `admin` routes, `NotFoundComponent` (sets HTTP 404 during SSR).

### i18n
Content: `LocalizedString` resolved by `LanguageService.localize()` (fallback fr → en → ar).
UI labels: `L(en, fr, ar)` + impure `| localize` pipe. Admin copy: `admin/admin-i18n.ts`.

### Sections
`SectionRendererComponent` maps `type` → component. The admin's `SectionPreviewComponent` renders the
real public components with a scoped `LanguageService` so editors preview any language.

## Media
Uploads → `backend/uploads` (Docker volume `ts2i_uploads`), served at `/uploads`. Shipped photos live
in `frontend/public/assets/images` and are listed to the image picker by `asset-manifest.json`.

**Responsive images** — `src/image-resizer.ts` on the SSR server: `GET /img/<w>/assets/…` or
`/img/<w>/uploads/…` (w ∈ 480/768/1080/1440/1920) returns a WebP of that width via `sharp`, cached
in `$IMG_CACHE_DIR` (default `os.tmpdir()/ts2i-img`, lost on container rebuild — regenerated on
demand). Any failure → 302 to the original. The `srcset` pipe writes these URLs into `<img srcset>`;
it is disabled under `ng serve` (Vite does not run `server.ts`). `sharp` is an
`externalDependencies` entry in `angular.json` (native module, never bundled).

## Email
`MailModule` (Nodemailer). A submission sends a staff notification to `MAIL_TO` and a confirmation to
the visitor in their language. No SMTP configured → logs a warning, submissions are still stored.
