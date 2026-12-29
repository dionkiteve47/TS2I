# Content model — exact JSON shapes

`L` = `LocalizedString` `{ "fr": "", "en": "", "ar": "" }`. Links (`href`, `ctaHref`, `secondaryHref`)
are language-less paths (`/laser`, `/contact#devis`) or full URLs; the frontend adds `/:lang`.
**Defaults in `admin/section-catalog.ts` must list every field** — the field editor only renders keys
a value already has.

## Section types

### `hero` — home opening with the laser animation
```json
{ "title": L, "subtitle": L,
  "primaryCta":   { "label": L, "href": "/contact#devis" },
  "secondaryCta": { "label": L, "href": "/realisations" },
  "readout": [ { "label": L, "value": L } ] }
```
The cut part, its dimensions and the HUD are part of the component (not content).

### `pageHeader` — first section of inner pages
```json
{ "title": L, "intro": L, "image": "/assets/images/x.webp" }
```
`image` empty → text only. Breadcrumb is generated.

### `serviceSelector` — trades list + detail panel
```json
{ "title": L, "intro": L,
  "items": [ { "icon": "gear", "title": L, "summary": L, "bullets": [L],
               "image": "", "ctaLabel": L, "href": "/solutions" } ] }
```

### `processChain` — numbered steps drawn as a dimension chain
```json
{ "title": L, "intro": L, "steps": [ { "title": L, "text": L } ] }
```
Columns = number of steps (6 seeded). Numbering is automatic.

### `projectsShowcase` — reads the Project collection
```json
{ "title": L, "intro": L, "trade": "" , "featuredOnly": false, "limit": 6,
  "showFilters": false, "ctaLabel": L, "ctaHref": "/realisations" }
```
`trade`: `""` (all) \| `machine` \| `automation` \| `maintenance` \| `laser`. `limit: 0` = all.
Without filters and with ≥ 3 projects → "feature" layout (one large card + column).
Empty title → no heading. Hidden entirely if the API returns nothing (unless filters are on).

### `materialsTable` — laser materials as a bill of materials
```json
{ "title": L, "intro": L,
  "rows": [ { "swatch": "acrylic", "material": L, "cut": L, "engrave": L, "uses": L } ],
  "note": L, "ctaLabel": L, "ctaHref": "/laser" }
```
`swatch`: `acrylic` `wood` `mdf` `textile` `plastic` `leather` `card` `rubber` (CSS-rendered samples).

### `splitFeature` — text + framed photo
```json
{ "title": L, "body": L, "bullets": [L], "image": "", "imageSide": "right",
  "tone": "light", "ctaLabel": L, "ctaHref": "/contact#devis" }
```
`body`: paragraphs separated by a blank line. `imageSide`: right \| left. `tone`: light (paper) \| dark (blueprint).
Empty `ctaLabel` → no button.

### `featureGrid` — icon + title + text, ruled two-column list
```json
{ "title": L, "intro": L, "items": [ { "icon": "check", "title": L, "text": L } ] }
```

### `sectorsStrip` — industries as pictogram cells
```json
{ "title": L, "items": [ { "icon": "factory", "name": L } ] }
```

### `galleryGrid` — photos with captions + lightbox
```json
{ "title": L, "intro": L, "items": [ { "image": "", "caption": L } ] }
```
First photo spans 2×2 on desktop.

### `faq`
```json
{ "title": L, "items": [ { "q": L, "a": L } ] }
```
First item opens by default.

### `ctaBanner`
```json
{ "title": L, "text": L, "ctaLabel": L, "ctaHref": "/contact#devis",
  "secondaryLabel": L, "secondaryHref": "tel:+216…" }
```

### `contactBlock` — contact details + quote form
```json
{ "title": L, "intro": L, "formTitle": L, "showMap": true }
```
Details come from the `contact` setting. The form wrapper has `id="devis"` — every "Demander un
devis" link (`/contact#devis`) scrolls there and focuses the first field. Map shown only for a Google
Maps embed URL (`contact.mapEmbedUrl`).

**Icons** (`icon` fields) — `ICON_NAMES` in `admin/field-schema.ts`: gear cpu wrench laser conveyor
cube flame bolt eye layers ruler shield factory car textile food flask box sign handshake clock file
users grid check phone mail map-pin.

## Project (réalisation) — `Project` model
```json
{ "slug": "convoyeur-rouleaux-motorise",            // made from the FR title at creation; then fixed
  "title": L, "category": "machine",                // machine | automation | maintenance | laser
  "sector": L, "client": "", "year": 2025,           // client "" = confidential; year null = hidden
  "summary": L, "challenge": L, "solution": L,
  "specs":   [ { "label": L, "value": L } ],         // the case study's technical title block
  "coverImage": "/assets/images/x.webp",
  "gallery": [ { "image": "", "caption": L } ],
  "featured": true, "isPublished": true, "order": 0 }
```

## Settings — one `SiteSetting` row per key
| Key | Shape |
|---|---|
| `identity` | `{ name, legalName, shortName, tagline: L, logoPath }` |
| `localization` | `{ languages: ["fr","en","ar"], defaultLanguage: "fr" }` — `languages` = the ones switched on for visitors (≥ 1); `defaultLanguage` ∈ `languages`. Both enforced on save (backend `validateLocalization`); readers go through `normalizeLocalization` (`core/localization.ts`) |
| `navigation` | `{ items: [{ label: L, path, pageSlug }], ctaLabel: L, ctaHref }` — items fixed-length in the admin |
| `contact` | `{ address: L, phones: [], emails: [], whatsapp, hours: L, mapLat, mapLng, mapEmbedUrl }` |
| `social` | `{ facebook, instagram, linkedin, youtube }` — empty or bare-domain URLs hide the icon |
| `footer` | `{ about: L, copyright: L }` — `{year}` in copyright becomes the current year |

## Submissions — `ContactSubmission.data` (kind `quote`)
`{ name, company, email, phone, need, deadline, message }` — `need` is stored as the readable label
in the visitor's language. Labels for the admin inbox: `SUBMISSION_FIELD_LABELS` in `admin-i18n.ts`.
