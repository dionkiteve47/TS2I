# Project map — what exists, and where it lives

Navigation map of the built system (2026-11-06). *Why* it is shaped this way: `ARCHITECTURE.md`.
Exact data shapes: `CONTENT-MODEL.md`.

## Capability inventory

### Public site
- **6 CMS pages**, all content from the database: `home` (`/`), `solutions`, `laser`,
  `realisations`, `a-propos`, `contact`. Slugs are French on purpose (FR is the main audience).
- **Case studies** at `/:lang/realisations/:slug` — rendered from the `Project` collection
  (`pages/project-detail`), with "next project" chaining.
- **3 languages** FR (default) / EN / AR (RTL, Noto Kufi Arabic). Instant switch; URLs `/:lang/...`.
  Each can be switched off in the admin (hidden + redirected to the default language, content kept).
- **SSR on every request** (`RenderMode.Server`); admin is client-rendered (`RenderMode.Client`).
- **SEO**: per-page title/description/OG from `Page.seo`; projects set their own;
  `/sitemap.xml` (pages + projects × enabled languages, hreflang) and `/robots.txt` from `src/server.ts`;
  real HTTP 404 on unknown pages (`RESPONSE_INIT`).
- **Quote form** (`shared/quote-form`, anchor `#devis` on the contact page) → `ContactSubmission`
  kind `quote`, staff e-mail + trilingual confirmation to the visitor (when SMTP is configured).
- Signature hero: live laser cut of a part on a honeycomb bed (`sections/hero-section`).

### Admin CMS (`/:lang/admin`)
- **Pages**: accordion section editor with live preview of the open section (real public components).
- **Réalisations**: list with reorder / featured / visible toggles; editor with live card preview.
- **Media** library (upload, pick); image pickers also browse `public/assets` via `asset-manifest.json`.
- **Settings**: identity, languages (on/off per language + default), navigation, contact, social, footer.
- **Demandes**: contact + quote inbox (NEW / READ / ARCHIVED).
- Trilingual admin UI (`admin/admin-i18n.ts`); single JWT admin; password change.

## Repository layout
```
TS2I/
├─ CLAUDE.md                      session entry point
├─ docs/                          this documentation set
├─ .claude/                       skills/, tools/doc-check.mjs, settings.json (Stop hook)
├─ docker-compose.yml             local stack: postgres, backend, frontend, cloudflared
├─ docker-compose.override.yml    LOCAL ONLY (gitignored) — Verdaccio npm proxy; template *.example
├─ docker-compose.prod.yml        production overlay (Caddy, no tunnel) + Caddyfile + .env.prod.example
├─ scripts/shot.sh                quick static screenshot (no animations) — prefer tools/visual-qa
├─ tools/visual-qa/               shoot.mjs (real-time screenshots) · smoke.mjs (24-step e2e: pages ×3 langs,
│                                 quote form, admin) · responsive-audit.mjs (overflow / targets / tiny
│                                 text at 320–1024, FR+AR, --admin) · page-length.mjs (phone scroll
│                                 length per page + per section) — puppeteer-core + installed Chrome
├─ backend/                       NestJS + Prisma
└─ frontend/                      Angular 21 SSR
```

### Backend — `backend/`
```
prisma/schema.prisma        AdminUser, Page, Section, Project, MediaAsset, SiteSetting, ContactSubmission
prisma/seed.ts              admin + 6 settings + 6 pages + 8 demo réalisations (FR/EN/AR)
prisma/migrations/          20261106174850_init
docker-entrypoint.sh        wait for db → migrate deploy → seed only if Page is empty → start
src/main.ts                 /api prefix, helmet, CORS, ValidationPipe, trust proxy
src/modules/
  auth/        JWT login, /me, change-password, guard (login throttled 10/15 min)
  pages/       public read + admin write (sections CRUD + reorder)
  projects/    réalisations: public list/detail (+next), admin CRUD + reorder      ← new vs BIS
  settings/    global settings (one row per key); `localization` validated on save
  media/       upload (multer, disk), list, delete
  submissions/ contact + quote inbox; staff mail + visitor confirmation
  mail/        nodemailer + mail-templates.ts (FR/EN/AR, contact + quote)
src/common/throttler/       proxy-aware client IP for rate limiting
```

**API** — public reads open, every write JWT-guarded.

| Method | Route | Auth |
|---|---|---|
| GET | `/api/health` | — |
| POST | `/api/auth/login` · GET `/api/auth/me` · POST `/api/auth/change-password` | — / JWT / JWT |
| GET | `/api/pages` · `/api/pages/:slug` | — |
| GET/PATCH | `/api/admin/pages`, `/:id` · POST `/:id/sections` · PATCH `/:id/sections/reorder` · PATCH/DELETE `/sections/:sectionId` | JWT |
| GET | `/api/projects?category=&featured=&limit=` · `/api/projects/:slug` (adds `next`) | — |
| GET/POST | `/api/admin/projects` · PATCH `/reorder` · GET/PATCH/DELETE `/:id` | JWT |
| GET | `/api/settings` · `/api/admin/settings` · PUT `/api/admin/settings/:key` | — / JWT |
| GET/POST/DELETE | `/api/admin/media` | JWT |
| POST | `/api/submissions` (kind `contact` \| `quote`) | — (throttled) |
| GET/PATCH/DELETE | `/api/admin/submissions`, `/counts`, `/:id` | JWT |

### Frontend — `frontend/src/`
```
server.ts                 Express: /api + /uploads proxy, /img resizer, sitemap, robots, AngularNodeAppEngine
image-resizer.ts          /img/<w>/(assets|uploads)/… → sharp WebP, disk-cached (srcset source)
index.html                fonts (Archivo wdth axis, Noto Kufi Arabic), favicon = traced mark
styles/                   _tokens (palette, type, spacing) · _mixins · _base · _admin
app/
  app.config.ts           zoneless, router (component input binding), http (fetch), hydration
  app.config.server.ts    SSR + ServerApiBackend (relative /api → API container)
  app.routes.ts           /:lang/{'',solutions,laser,realisations,realisations/:slug,a-propos,contact,admin}
  core/                   api, auth (+interceptor, guards), language, settings, localization, seo, anchor-scroll,
                          localize/media-url/srcset pipes, models, project-categories, server-api-backend
  layout/                 header (transparent → solid, drawer < 1200px), footer (cartouche),
                          language-switcher, action-dock (phone bottom strip / WhatsApp button)
  shared/                 ui/button, ui/icon (technical pictograms), ui/brand-mark (inline traced logo),
                          project-card, quote-form
  sections/               section-renderer + 13 section components (below)
  pages/                  page-host (any CMS page), project-detail, not-found
  admin/                  routes, layout, login, pages, page-editor, section-picker, section-preview,
                          field-editor, image-picker, media, settings, localization-editor,
                          submissions, projects, project-editor,
                          section-catalog.ts, field-schema.ts, admin-i18n.ts, link-options.service.ts
public/assets/            brand/ (original PNG + traced SVGs) · images/ (placeholder photos + CREDITS.md)
scripts/generate-asset-manifest.mjs   runs before dev/build → public/assets/asset-manifest.json
```

### Section types (13) — shapes in `CONTENT-MODEL.md`
| Group | Types |
|---|---|
| Header | `hero` (laser), `pageHeader` |
| Content | `serviceSelector`, `splitFeature`, `faq` |
| Lists | `processChain`, `materialsTable`, `featureGrid`, `sectorsStrip` |
| Projects | `projectsShowcase` (reads the Project collection) |
| Media | `galleryGrid` |
| Conversion | `ctaBanner`, `contactBlock` (contact details + quote form `#devis`) |

## The rituals that break things silently
1. **New section type** — component + `section-renderer` case + `section-catalog.ts` entry (defaults
   list *every* field) + `CONTENT-MODEL.md`. Skill: `new-section-type`.
2. **New content field** — control by key name in `field-schema.ts`, label in `FIELD_LABELS`, or hide it.
3. **FieldEditor emits spread the original object** — hidden keys (`slug`, `path`) round-trip.
4. **Never hardcode page copy**; UI labels are `L(en, fr, ar)`.
5. **Zoneless state** — signals only for anything a template reads.
