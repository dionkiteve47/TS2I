# Rules & conventions

`CLAUDE.md` carries the few that bite hardest; this is the full list. Read it before touching
`frontend/src/app/admin`, `sections/`, the i18n plumbing or the SSR wiring.

## Angular 21 (zoneless, SSR)
- **State a template reads is a signal** (`signal`, `computed`, `input()`, `toSignal`). Zoneless change
  detection does not notice `this.x = …` inside a `subscribe()` / `setTimeout`. Private buffers that no
  template reads (e.g. the admin's save drafts) may stay plain fields.
- **Browser-only APIs** (`window`, `requestAnimationFrame`, `matchMedia`, `IntersectionObserver`,
  `localStorage`) only inside `afterNextRender` or behind `isPlatformBrowser`. **`DestroyRef.onDestroy`
  and `ngOnDestroy` run on the server after every render** — guard their browser calls too.
- Keep server and client DOM identical for hydration: never branch a template on platform.
- **API calls use relative URLs** (`API_BASE_URL = ''` on both sides). Never re-introduce an absolute
  server-side API URL: it breaks transfer-cache keys and every page re-fetches after hydration.
- Components: standalone (default), `ChangeDetectionStrategy.OnPush`, `input()`/`output()` for new code,
  separate `.ts` / `.html` / `.scss` files, `*.component.ts` naming (kept from BIS for consistency).
- Run `npx ng build` after changes (the official Angular skill's rule) — then the `verify-build` skill.

## Content & i18n
- **Never hardcode page copy.** It comes from the API (seeded in `backend/prisma/seed.ts`).
- Static UI labels: `const L = (en, fr, ar) => ({ en, fr, ar })` in the component + `| localize`.
  **Argument order is en, fr, ar** — everywhere, including the seed. FR is the default *language*, not
  the first argument.
- Localized strings resolve fr → en → ar when a translation is missing.
- URLs are `/:lang/<path>`; links in content are language-less (`/laser`), the frontend prefixes them.
- Languages a **visitor** sees come from `LanguageService.available()` / `SettingsService.languages()`
  (switchable in the admin). `LOCALES` is every language the CMS knows — admin and preview only.
- `/ar` sets `dir="rtl"`. Use logical CSS properties; mirror directional glyphs explicitly.
- Every "request a quote" CTA points to `/contact#devis`; `ButtonComponent` + `AnchorScrollService`
  navigate, wait for the section, scroll and focus the first field.

## Pages, sections, projects
- A page = ordered sections. Adding a section type = component + `section-renderer` case +
  `admin/section-catalog.ts` entry (name, description, wireframe, **defaults listing every field**) +
  `docs/CONTENT-MODEL.md`. Skill: `new-section-type`.
- Réalisations live in the `Project` collection. A section that shows them **queries** the API; it does
  not copy project data into its content.
- Project slugs are generated from the French title at creation and then fixed (stable URLs).
- The seed upserts its demo projects **by slug** and resets pages' section content; it never touches
  admin-created projects, submissions, media or the admin password. Docker seeds only an empty DB.

## Admin (for non-technical editors)
- Controls are chosen by **key name** in `admin/field-schema.ts`: images (`image`, `coverImage`…),
  enums (`tone`, `imageSide`, `swatch`, `category`, `trade`), links (`href`, `ctaHref`,
  `secondaryHref`), icons (`icon`). New field → give it a control or hide it, and a label in
  `FIELD_LABELS` (`admin-i18n.ts`).
- Never expose a raw path, slug, type name or JSON. Hidden keys round-trip because every FieldEditor
  emit spreads the original object.
- All admin copy lives in `admin/admin-i18n.ts` (trilingual); no inline strings in admin templates.
- Images are chosen (picker), never typed. Files dropped into `frontend/public/assets/images` appear in
  the picker after the next build (`asset-manifest.json`).

## Styling
- Tokens only (`_tokens.scss`); no hex in components except inside SVG wireframes/samples.
- `@use 'mixins' as *;` — `up()`/`down()` breakpoints, `display()`, `label`, `blueprint-ground`,
  `crop-marks`, `container`.
- Global primitives in `_base.scss`: `.container(--wide)`, `.sec`, `.sec--paper|white|blueprint`,
  `.sec-head`, `.on-dark`, `.pixel-list`, `.link-arrow`, `.visually-hidden`.
- Motion: see `DESIGN-SYSTEM.md` → Motion. No new scroll-triggered animations.
- **Responsive is part of done**: run `node tools/visual-qa/responsive-audit.mjs <base>` (0 overflow,
  0 warnings) — rules in `DESIGN-SYSTEM.md` → Responsive. Grid columns are `minmax(0, 1fr)`, never
  bare `1fr`/`auto` (an iframe or long word widens a 320px column). Hover effects go inside
  `@media (hover: hover)`; touch targets ≥ 44px under `@media (pointer: coarse)`.
- **Phones get their own compact layout**, not a squeezed desktop one: fold, pack or remove (→
  `DESIGN-SYSTEM.md` → Phone compaction); check `tools/visual-qa/page-length.mjs` before/after.
  Swipe rails use `@include swipe-rail`; resize a `ui-icon` responsively with `--icon-size`.
- **Images**: `<img [src]="x | mediaUrl" [attr.srcset]="x | srcset" sizes="…">` — always give
  `sizes` for the slot's real width.

## Backend
- Feature module per domain under `src/modules/<name>/`, registered in `app.module.ts`.
- Public GETs open; **every write behind `JwtAuthGuard`**. DTOs validated by class-validator
  (`whitelist: true`).
- Schema changes: edit `schema.prisma` → `npx prisma migrate dev --name <what>` → commit the migration.
  Containers apply migrations on boot (`migrate deploy`).
- Secrets via env only. `.env` files are gitignored; templates are `*.example`.
- `bcryptjs`, not native `bcrypt` (won't build on this machine).

## Process
- Every change is documented in the same commit (`record-work` skill). Commit only when asked.
- Visual changes are checked with `tools/visual-qa` at desktop, true 390px mobile, `/ar`, and
  reduced motion before being called done.
