# Design system — "Bureau d'études"

The site reads as an **engineering drawing set** for a company whose product is engineering.
Drawing vocabulary is used only where it carries real information — never as wallpaper.

| Device | Where | What it encodes |
|---|---|---|
| Live laser cut + dimensions | home `hero` | what TS2I does, in one moment (the site's one bold element) |
| Blueprint ground (navy + 16/80 px grid) | heroes, page headers, process, CTA | the design office |
| Drafting-film paper (#eef1f5) | light sections | the drawing sheet |
| Chain of dimensions | `processChain` | a real sequence — numbering is justified |
| Bill of materials (nomenclature) | `materialsTable` | item no., material sample, capability |
| Title block (cartouche) | footer, project "fiche technique", contact details | real particulars |
| Crop marks around photos | page headers, split features | plotted sheet / viewport |
| Logo pixel squares as diamonds | bullet markers, CTA banner | the brand's own motif |

## Colour — `frontend/src/styles/_tokens.scss`
Sampled from the client logo (`public/assets/brand/ts2i-logo-original.png`).

| Token | Hex | Role |
|---|---|---|
| `--c-logo-navy` | #2D3681 | left half of the mark |
| `--c-logo-ink` | #25336B | the wordmark |
| `--c-logo-cyan` / `--c-cyan` | #2C9DD6 | right half + pixels; primary CTA, kerf, accents |
| `--c-logo-steel` / `--c-steel` | #1756A4 | overlap; icons and links on paper |
| `--c-blueprint` | #141C4F | dark ground (deepened navy); `-2` raised, `-3` footer |
| `--c-paper` | #EEF1F5 | light ground — cool, never cream |
| `--c-ink` / `--c-ink-soft` | #1B2552 / #4A5478 | text on paper |
| `--c-cyan-hi` | #6CC4EF | cyan *text* on blueprint (AA at body size) |
| `--c-spark` | #FF8A3D | **laser hot-spot only** — never a UI colour |

Dark sections add `.on-dark`, which swaps `--text`, `--text-muted`, `--border`.
The ported admin still reads BIS token names (`--c-navy`, `--c-crimson`…); they are aliases mapped
onto TS2I colours at the bottom of the token block — `--c-crimson` is the admin's action colour
(steel blue here), not red.

## Type
**Archivo** across its width axis does every Latin job; **Noto Kufi Arabic** carries Arabic
(geometric Kufi pairs with an expanded grotesk). Loaded from Google Fonts in `index.html`.

| Use | Setting |
|---|---|
| Display / headings | `@include display()` — `font-stretch: 112%`, weight 760–800, tight leading, balanced wrap |
| Spec labels (dt, table heads, HUD) | `@include label` — `font-stretch: 82%`, 600, **sentence case** (never all caps) |
| Body | 100% width, 1rem, line-height 1.62, lines ≤ ~60ch |

No monospace anywhere — figures use `font-variant-numeric: tabular-nums`. Scale: `--fs-display`,
`--fs-h1…h4`, `--fs-lead`, `--fs-body`, `--fs-small`, `--fs-label` (fluid `clamp()`).

## Layout
- Containers: `--container` 1240px, `--container-wide` 1400px, gutter `clamp(1rem…2.75rem)`.
- Section head = **editorial split**: heading left (6fr), intro right (5fr) — `.sec-head`. No eyebrows.
- Left-aligned everywhere; centred text only in the lightbox caption.
- Radii are machined (2–8px). Borders/hairlines do structure; shadows only for "lifted" things
  (the cut part, the case-study cover).
- Breakpoints (`_mixins.scss`): 480 / 768 / 1024 / 1280, plus `$bp-nav` 1200 (full desktop nav).

## Responsive — phone, tablet, landscape
Verified at 320 / 360 / 390 / 414 / 768 / 1024 in FR and AR with `tools/visual-qa/responsive-audit.mjs`
(no sideways scroll, targets, text ≥ 12px).
- **Header**: drawer below 1200px (6 links + languages + CTA do not fit a 1024 tablet). Landscape
  phone: two-column drawer. Closes on Escape and when rotated past 1200px.
- **Action dock** (`layout/action-dock`): phones < 768 get a bottom strip — Appeler · WhatsApp ·
  Demander un devis — after half a screen of scroll; it hides while a field has focus (keyboard).
  Tablet/desktop keep the round WhatsApp button. The footer pads by `--dock-h`.
- **Phones (< 480)**: `--wdth-display` 104%, smaller `--fs-h1`/`--fs-display`, 64px header —
  long French words must fit 320px. Headings `overflow-wrap: break-word; hyphens: auto`.
- **Phone compaction (< 768)**: scrolling is the cost, so phones remove, fold or pack what a desktop
  can afford. Section padding 44px, lead = body size. Footer: no blurb, no headings, cartouche reduced
  to company name + language. CTA banner: no pixel cluster. Page-header photo = tinted background
  behind the title. Split features fold paragraphs after the lead behind "Lire la suite". Réalisations
  grid = **row cards**. BOM rows: cut | engrave side by side, applications inline. Sectors: icon beside
  name. Gallery: 3 across. Photos go landscape (16:9 / 2:1). Measure with
  `tools/visual-qa/page-length.mjs` (references in its header) before and after a change.
- **Swipe rails** (`@include swipe-rail`) on phones: process chain (the desktop dimension chain,
  next step peeking), case-study gallery, projects-showcase filters (chips) and the home "Réalisations" teaser
  (84% cards, next one peeking, scroll-snap). Lightbox swipes (mirrored in Arabic) with a counter.
- **Stacking for reading order**: contact = sheet → quote form → map; hero readout = one-line rows;
  process chain vertical on tablets only (768–1279, title | text columns); feature layout ≥ 1200 only.
- **Touch** (`pointer: coarse`): 44px targets (`@include touch-pad` grows small links without
  moving layout), form fields 16px (no iOS zoom), no hover-only effects (`@media (hover: hover)`),
  quote anchors focus the section, not a field (no surprise keyboard). Safe-area insets respected.
- **Images**: every public `<img>` has `srcset` (`| srcset` pipe) + `sizes`; the SSR server resizes
  on demand (`/img/<w>/…`). Phones load ~10% of the original bytes.
- **French typography**: `localize` inserts a narrow no-break space before `? ! : ;` (no orphaned
  "?" on a phone line).

## Motion
- **One orchestrated moment**: the hero (copy rises once, laser cuts once, dimensions draw in).
  Replay is user-triggered. Everything else moves only in answer to the user (selector switch,
  filters, FAQ, image hover zoom, lightbox).
- No scroll-triggered fade-ups. `transform`/`opacity` only. `prefers-reduced-motion` → the hero jumps
  to the finished drawing; transitions removed.
- Hero states: `is-idle` (uncut plate — SSR / no-JS) → `is-cutting` → `is-done`. Server-side code
  must not touch rAF (see `CHANGELOG.md` 2026-11-06 traps).

## Logo
- `ts2i-logo-original.png` (256×160) — the client's master; use for print/OG until a vector arrives.
- `ts2i-mark.svg` / `ts2i-logo.svg` — **traced** from that PNG (OpenCV, alpha-aware colour
  classification). The mark is faithful; the traced wordmark is rough, so the digital lockup is
  **traced mark + "TS2I" set in Archivo 125% / 800** (`ui-brand-mark` + text).
- `ui-brand-mark` renders the mark inline; `tone="dark"` lifts the navy half to near-white so it
  reads on blueprint. Owed: the client's vector logo (`STATE.md`).

## Imagery
Placeholder photos (Wikimedia Commons, CC licences) in `public/assets/images` — credits in
`CREDITS.md` there. Replace with TS2I's own workshop photos before launch. Photos sit in crop-mark
frames; page-header photos get a slight desaturation to sit in the blueprint palette.

## Icons — `shared/ui/icon`
Technical line pictograms, 24px grid, 1.6 stroke, square caps, mitred joins. Brand marks filled.

## RTL
Logical properties only (`margin-inline`, `inset-inline-start`…). Arabic drops letter-spacing and
font-stretch. Directional glyphs (arrows, dimension arrowheads, CTA pixels) are mirrored with
`:host-context([dir='rtl'])`.

## Don'ts (the generic defaults this design deliberately avoids)
Cream backgrounds, terracotta accents, tracked ALL-CAPS eyebrows, identical rounded card decks,
monospace data labels, `A · B · C` meta strings (the readout uses label/value cells instead),
scroll fade-ups on every section, a "big number + label" stats band with invented figures.
