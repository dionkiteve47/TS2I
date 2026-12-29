# Decisions

Locked product/tech decisions, each with what was rejected and why. Newest last.

## D1 — Fork the BIS back office, design a new front office (2026-11-06)
**Chosen**: reuse BIS's admin logic (pages→sections CMS, field schema by key name, section catalog,
media picker, settings, submissions inbox, auth) and its backend modules; write the public site from
scratch. **Rejected**: reskinning BIS's school template (wrong vocabulary for an industrial firm);
a headless CMS (Strapi/Directus — another service to run, and the editors already know this admin).

## D2 — Angular 21 LTS, not 22 (2026-11-06)
**Chosen**: Angular 21.2 (zoneless default, `AngularNodeAppEngine`). **Rejected**: Angular 22 — every
22.x CLI requires Node ≥ 24.15 and this machine runs 24.14, shared with BIS/ImagineLab/GeoSoul.
Upgrading Node system-wide was not worth the risk for a new project. Upgrade path is roadmap **R1**
(`ng update` once Node is bumped). Docker images use `node:22-alpine` and are unaffected.

## D3 — NestJS 11 + Prisma 7 (2026-11-06)
**Chosen**: the BIS-proven versions (Prisma 7 pg adapter = no engine downloads, which matters on this
network). **Rejected**: NestJS 12 (new major, no gain for this scope — roadmap **R2**); Prisma 8 (RC).

## D4 — French first, French slugs (2026-11-06)
**Chosen**: default language FR; page slugs `solutions`, `laser`, `realisations`, `a-propos`,
`contact`; EN and AR as full translations. **Rejected**: English slugs (BIS) — TS2I's clients search
and read in French; Arabic slugs — unreadable when shared as text, and one slug set keeps routing simple.

## D5 — Réalisations as a `Project` collection (2026-11-06)
**Chosen**: a model with its own admin and URLs; sections query it. **Rejected**: a "projects" section
type holding the list in its JSON — no detail pages, no SEO, and the same project would have to be
copied into every page that shows it.

## D6 — "Bureau d'études" visual direction (2026-11-06)
**Chosen**: drawing-set vocabulary (blueprint, dimensions, BOM, cartouche) carrying real information;
one bold moment (the laser hero). **Rejected**: generic industrial template (stock hero photo +
stats band + card grid); dark "tech" theme with neon accent; cream editorial. Full rationale and
don'ts in `DESIGN-SYSTEM.md`.

## D7 — One type family (Archivo, width axis) + Noto Kufi Arabic (2026-11-06)
**Chosen**: expanded Archivo for headings (nameplate feel), condensed for labels, normal for body.
**Rejected**: Space Grotesk/Inter (the default pairing), a monospace for data (a generated-design tell
and unnecessary with tabular figures), IBM Plex Sans Arabic (less character next to an expanded grotesk).

## D8 — Traced SVG mark, re-set wordmark (2026-11-06)
**Chosen**: trace the mark from the client's 256-px PNG; set "TS2I" in Archivo for the digital lockup.
**Rejected**: using the PNG in the header (blurry at 2×, unreadable navy on blueprint); a traced
wordmark (JPEG-like artefacts in the source). Replace when the client provides vector artwork.

## D9 — Relative API URLs on the server (2026-11-06)
**Chosen**: `API_BASE_URL = ''` everywhere + `ServerApiBackend` rewriting `/api` during SSR.
**Rejected**: BIS's absolute server URL (`API_URL` in `app.config.server.ts`) — transfer-cache keys
never match, so every page re-fetched after hydration; `HTTP_TRANSFER_CACHE_ORIGIN_MAP` — it maps
origin to origin and cannot map to a relative URL.

## D10 — Placeholder photography from Wikimedia Commons (2026-11-06)
**Chosen**: CC-licensed industrial photos with a credits file, clearly owed for replacement.
**Rejected**: Unsplash/Pexels scraping (blocked to scripts); AI-generated "workshop" images (would
read as fake for a firm whose credibility is its real work).

## D12 — Responsive images resized on demand by the SSR server (2026-11-06)
**Chosen**: `/img/<width>/<path>` route with `sharp` + disk cache, fixed width list, fallback to the
original. One mechanism for shipped photos and admin uploads, nothing to migrate, no 404 risk.
**Rejected**: pre-generated variants (needs a build step for assets *and* resize-on-upload in the
backend, and old uploads would lack variants → broken `srcset`); a third-party image CDN (cost,
another account for the client).

## D11 — Not built (2026-11-06)
Newsletter (removed from the BIS fork: no B2B value), testimonials and client-logo strips (no real
data yet — inventing them would mislead), a stats band (no verified figures), file attachments on the
quote form (needs storage + scanning — roadmap **R4**).

## D13 — Switching a language off hides it, it doesn't delete it (2026-11-07)
**Chosen**: `localization.languages` is a visibility switch. A language that is off disappears from
the switcher and sitemap, and its URLs **302 to the same page in the default language**; its content
stays in the database and editable/previewable in the admin; the admin UI itself stays available in
all three languages (it is the editors' interface, not the site). The default language can't be off.
**Rejected**: 404 for an off language (breaks links already shared or indexed — Facebook posts,
search results); clearing its content (switching back on would mean re-translating everything);
also hiding the language from the admin (an Arabic-speaking editor would lose their interface, and
nobody could prepare a translation before switching it on).
