# Changelog

Every change, newest first, with the traps it came with. **Search it, never read it whole**
(`grep -n "^## " docs/CHANGELOG.md`, then read one entry). How to add an entry: the `record-work` skill.

---

## 2026-11-07 — Languages can be switched on/off from the admin
**What**: Admin → Paramètres → Langues now has an on/off switch per language (FR/EN/AR) plus the
default-language choice, restricted to languages that are on. The `localization.languages` setting,
stored since the seed but ignored by every consumer, is now wired end to end: a switched-off
language leaves the public language switcher (hidden entirely when one language is left; the footer
cartouche then states the language as text) and the sitemap, and its URLs **302 to the same page in
the default language** (`/ar/laser?x` → `/fr/laser?x`). Content is kept and stays editable/previewable
in the admin, which itself stays usable in all three languages (D13). The backend rejects a save with
no language on or a default that is off. Saving any setting now also updates `SettingsService` in
that tab (`patch`), so the site chrome and guard follow without a reload.
**Files**: `frontend/src/app/core/localization.ts` (new, framework-free `normalizeLocalization`),
`core/settings.service.ts` (`languages`, `defaultLanguage`, `patch`), `core/language.service.ts`
(`available`, `multilingual`), `core/guards.ts` (`langGuard`), `app.routes.ts`
(`runGuardsAndResolvers: 'always'`), `layout/header`, `layout/footer`, `src/server.ts` (sitemap),
`admin/localization-editor/*` (rewritten), `admin/settings/*`, `admin/admin-i18n.ts`,
`core/models.ts` (`LOCALE_NAMES`); backend `modules/settings/localization.ts` (+ spec, 5 tests),
`settings.service.ts`.
**Traps**:
- `LOCALES` = every language the CMS knows (admin UI, section preview, field-editor tabs, robots
  `Disallow`). Anything a **visitor** sees must use `SettingsService.languages()` /
  `LanguageService.available()`. A new public language list built from `LOCALES` resurrects a
  switched-off language.
- `langGuard` sits on the `:lang` parent, whose guards by default only re-run when `:lang` changes:
  `/ar/admin` → `/ar/laser` in one tab would skip the check. Hence `runGuardsAndResolvers: 'always'`.
  The admin exemption matches the URL (`/<lang>/admin…`), so the guard needs `state`, not just `route`.
- The default language's switch is locked (`aria-disabled`, still focusable) — that is what keeps
  "at least one language on" true in the UI. The backend enforces both rules independently
  (`validateLocalization`), so don't remove one side assuming the other.
- `sitemap.xml` now fetches `/api/settings` too; it already 503s if the API is down.
- The old editor bound `[checked]` to a never-updating input, so its active-radio highlight didn't
  move on click. The rewrite keeps local state in a `linkedSignal`.
- Testing zoneless UI with puppeteer: read the DOM ~1 frame after a click, or it shows the old state.

## 2026-11-07 — Mobile compaction: phone pages 30–60% shorter
**What**: Phones (< 768px) now use space more tightly: what a big screen can afford but a phone can't
is removed, folded or packed, and nothing changes from 768px up. Measured at 390px FR (new
`tools/visual-qa/page-length.mjs`), in screens: home 10.3 → 7.0, solutions 9.0 → 5.4, laser 8.8 → 5.3,
réalisations 7.5 → 3.0, à propos 6.5 → 3.8, contact 4.5 → 3.1, case study 4.9 → 3.3. Footer
1329 → 677px. Desktop 1440 is unchanged to the pixel.
- **Global**: `--section-py` 44px, `--fs-lead` = body, `--fs-h2` 1.55rem (< 480), tighter `.sec-head`;
  `btn--lg` 50px (< 480).
- **Removed on phones**: footer blurb, cartouche "Atelier" + "Métiers" cells (they repeat the contact
  list and the site), footer headings (kept for screen readers); CTA-banner pixel cluster.
- **Re-laid out**: process chain = horizontal swipe rail (the desktop dimension chain, next step
  peeking) instead of 6 stacked steps; réalisations grid = row cards (112px thumbnail beside the
  text, `project-card [row]`); BOM rows = cut | engrave side by side, applications inline, one ruled
  table; sectors = icon beside name; gallery 3 across; contact sheet label | value on one line;
  case-study gallery = swipe rail; "next project" arrow beside its title.
- **Folded / moved**: page-header photo becomes a tinted background behind the title (no height);
  split-feature paragraphs after the lead fold behind "Lire la suite" (phones only).
- Shorter photos (split 16:9, service selector 2:1, case cover 3:2, map 16:9).
**Files**: `styles/_tokens|_mixins|_base`, `layout/footer/*`, `shared/project-card/*`,
`shared/ui/icon/*`, `shared/ui/button`, `shared/quote-form`, `sections/{process-chain,
materials-table,sectors-strip,page-header,split-feature,service-selector,cta-banner,faq,
feature-grid,gallery-grid,contact-block,projects-showcase}`, `pages/project-detail`,
`tools/visual-qa/page-length.mjs` (new), `tools/visual-qa/responsive-audit.mjs`.
**Traps**:
- `ui-icon` sizes its inner span with an **inline** style, so a parent's CSS couldn't resize it.
  It now reads `var(--icon-size, <size>px)`: set `--icon-size` on the `ui-icon` in a media query.
- Process chain: `horizontal` = ≥ 1280 **or** < 768, `vertical` = tablets only (local mixins in its
  SCSS). A change to the desktop chain now also changes phones.
- `swipe-rail` (now in `_mixins`) bleeds with a negative inline margin. On an element that *is*
  the container (`.pd__gallery.container--wide`), reset `margin-inline: 0` after the include, or
  the rail shifts sideways.
- The footer's "Pages"/"Contact" headings are visually hidden **by media query**, not the
  `.visually-hidden` class. `responsive-audit.mjs` now treats any absolute 1×1 box as intentionally
  clipped (it used to flag them).
- "Lire la suite" is CSS-only on ≥ 768 (toggle `display: none`, `.split__rest` always shown), and the
  folded text stays in the DOM for SEO. The split-feature lead is `.split__p--lead`, no longer
  `:first-of-type`, since the folded paragraphs now sit in their own wrapper.
- Footer contact rows are only 44px tall when they hold a link (phone, e-mail), on every touch
  width, so tablets are 17px shorter too.
- The contact phone link went to 43.8px after its text shrank: `touch-pad(0.65rem)` there.

## 2026-11-06 — Fully responsive: phones, tablets, landscape, touch (+ R7 responsive images)
**What**: Audited every public page and the admin at 320–1024 px in FR and AR with a new
`tools/visual-qa/responsive-audit.mjs`, then fixed what it and the screenshots showed. Header
drawer below 1200 px (the 1024 nav pushed the CTA off-screen); new **action dock** for phones
(Appeler · WhatsApp · Devis, replaces whatsapp-float there); swipe rails for the project filters and
the home teaser; lightbox swipe + counter; process chain vertical below 1280 (titles collided at
1024); feature layout ≥ 1200; contact order sheet → form → map; compact hero readout; landscape
hero side by side; 44px touch targets, 16px fields, hover effects only on hover devices; French
narrow no-break spaces before `? ! : ;`; 12px minimum text. Admin: one-row top bar (account moved to
the drawer, scrim to close it), pinned save bar in the project editor, sticky Save in the page
editor, touch-sized controls. **R7**: `/img/<w>/…` resizer (sharp) + `srcset` on every public
image — phone page weight ~3 MB → ~1 MB. Audit result: 0 overflow, 0 warnings (public), 0 overflow (admin).
**Files**: `frontend/src/image-resizer.ts`, `server.ts`, `core/srcset.pipe.ts`,
`layout/action-dock/*` (new), `layout/header/*`, `layout/footer/*`, `styles/_tokens|_mixins|_base|_admin`,
section/page SCSS, `admin/layout|page-editor|project-editor|projects|field-editor|login`,
`angular.json` (externalDependencies), `tools/visual-qa/responsive-audit.mjs`.
**Traps**:
- **`backdrop-filter` on `.hdr` made the header the containing block of the fixed drawer** — the open
  menu collapsed to 64px and its links floated over the page with no background (pre-existing bug).
  The frosted background now lives on `.hdr::before`. Same trap for `transform`/`filter` on any
  ancestor of a `position: fixed` element.
- An `<iframe>` (the map) has a 300px intrinsic min-width: in a grid with an `auto`/`1fr` column it
  widens a 320px phone layout. Use `minmax(0, 1fr)`.
- A long word in a big heading overflows **its text, not its box** — `getBoundingClientRect` on the
  element misses it; the audit measures text ranges.
- Phone numbers inside Arabic text need `dir="ltr"` (the drawer showed "000 000 00 216+").
- `sharp` must stay in `angular.json` `externalDependencies`; the Docker image runs
  `npm install` so the lockfile's `@img/sharp-linuxmusl-x64` is fetched for Alpine. Normalise the
  lockfile (`localhost:4873` → registry.npmjs.org) after any host install.
- The `srcset` pipe is off under `ng serve` (no `/img` route there) — images look full-size in dev.
- Git Bash rewrites `--only=/admin` to a Windows path: prefix `MSYS_NO_PATHCONV=1`.

## 2026-11-06 — Project bootstrap: TS2I site vitrine + admin CMS
**What**: New project for TS2I (Ben Arous — special machines to spec, automation, maintenance, laser
cutting). Back office forked from BIS (pages→sections CMS, field schema, media, settings, submissions,
auth); public front office designed from scratch ("bureau d'études": laser-cutting hero, dimension
chain, bill of materials, cartouche footer). Added a `Project` collection (réalisations) with admin
CRUD and case-study pages; quote form (`#devis`) with FR/EN/AR confirmation e-mails; newsletter
dropped. Angular 21 (zoneless, `AngularNodeAppEngine`), NestJS 11, Prisma 7, Docker project `ts2i`
(ports 5544/3700/4700) + Cloudflare quick tunnel. Logo mark traced to SVG; 21 placeholder photos from
Wikimedia Commons. `tools/visual-qa` (real-time screenshots + a 24-step end-to-end smoke test,
passing through the public tunnel). Docs set, project skills (record-work, new-section-type, verify-build, visual-qa,
run-demo) and vendored official skills (Anthropic frontend-design with TS2I overrides, Angular
angular-developer); doc-check Stop hook.
**Files**: everything — start at `CLAUDE.md`, `docs/PROJECT-MAP.md`.
**Traps**:
- **Angular 22 needs Node ≥ 24.15**; this machine has 24.14 → Angular 21 LTS (`DECISIONS.md` D2).
- **Zoneless**: plain fields assigned in `subscribe()` never re-render. The BIS admin was mostly
  signals; the remaining plain fields (`metaDraft`, `drafts`, FieldEditor `value`) are never read by a
  template after async work, so they were left — don't copy that pattern into anything rendered.
- **HTTP transfer cache keys by URL.** BIS's absolute server API URL made every hydrated page
  re-fetch (content → spinner → content). Fixed with relative URLs everywhere + `ServerApiBackend`
  (an `HttpBackend`, so it runs after the cache has keyed the request). `HTTP_TRANSFER_CACHE_ORIGIN_MAP`
  can't express "map to relative" (it validates an origin).
- **`DestroyRef.onDestroy` runs during SSR** (after each render). `cancelAnimationFrame` there crashed
  the SSR process with an uncaught `ReferenceError` while the page still rendered.
- **Hero state machine**: idle (uncut plate, SSR/no-JS) → cutting → done. An earlier version hid the
  cut behind an `html.js` class and left an empty "finished" plate whenever the animation didn't start.
  Hide-transitions must not carry the reveal delays (they made dimensions fade out *during* the cut).
- **A `display:flex` `<th>`/`<td>` stops being a table cell** — row rules misalign. Flex an inner span.
- **Grid row stretching**: items spanning rows with a tall neighbour spread out; a trailing `1fr` track
  (`--svc-rows`) absorbs the extra height (service selector).
- **Host npm through Verdaccio writes `http://localhost:4873/` into package-lock.json**; containers
  can't reach it → `npm error Exit handler never called!`. Lockfiles normalised to registry.npmjs.org;
  Dockerfiles set `npm config set replace-registry-host always`.
- **Headless Chrome `--virtual-time-budget` freezes requestAnimationFrame**, and `--window-size` has a
  ~500px floor (a "390px" shot is 500px cropped). Use `tools/visual-qa/shoot.mjs` (puppeteer-core,
  real time, true mobile viewport).
- **Angular 21 deopts to client-side rendering when a request carries ANY untrusted `X-Forwarded-*`
  header** — silently: through the Cloudflare tunnel every page was CSR (no SSR'd content, and the
  404 page answered 200). `server.ts` now trusts x-forwarded-for/-proto/-host/-port. Symptom to look
  for: `Received "x-forwarded-for" header but "trustProxyHeaders" was not set up` in the frontend log.
  Test SSR *through the tunnel*, not only on localhost.
- **Bash heredocs containing backticks break the agent's shell wrapper** ("unexpected EOF looking for
  matching `'`") — write scripts/files with the Write tool.
- **Python's certificate store rejects commons.wikimedia.org** (expired chain) — fetch with curl.
  Commons now only serves standard thumbnail widths (e.g. 1280/1920); other widths return an HTML error.
- The seed's `L()` is `(en, fr, ar)` even though FR is the default language — keep that order.
- The showcase's filter field is `trade` (allows "all"); a project's own field is `category`
  (exactly one) — two keys so the admin dropdowns can differ.
