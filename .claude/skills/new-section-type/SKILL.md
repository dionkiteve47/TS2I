---
name: new-section-type
description: Add a new CMS section type to the TS2I site end to end — public component, renderer case, admin catalog entry with wireframe and defaults, field-schema controls, labels, and the CONTENT-MODEL shape. Use whenever a page needs a block that no existing section type covers, or the user asks for a "new section", "new block" or "new layout" an editor can add.
---

# New section type

A section type lives in **four places that must agree** — miss one and either the site silently skips
the section or the admin shows a blank, unusable form. First check `docs/CONTENT-MODEL.md`: an
existing type with an extra field is often the better answer.

## 0 — Design it first
Read the `frontend-design` skill (TS2I overrides). Decide the content shape *before* coding: every
field an editor will fill, as `L` (localized), string, number, boolean, image, link, icon or enum.
Name fields so `admin/field-schema.ts` picks the right control **by key name**:

| Key | Control |
|---|---|
| `image`, `coverImage` | image picker |
| `href`, `ctaHref`, `secondaryHref` | page-link chooser |
| `icon` | icon grid (`ICON_NAMES`) |
| `tone`, `imageSide`, `swatch`, `trade`, `category` | dropdowns (`ENUM_KEYS`) |
| `body`, `text`, `summary`, `intro`, `note`, `a`, … | textarea (`isLong` in field-editor) |
| anything `{fr,en,ar}` | three language inputs |

A new enum or link key → add it to `field-schema.ts`.

## 1 — The component (`frontend/src/app/sections/<name>-section/`)
Three files: `.ts`, `.html`, `.scss`. Pattern (copy `feature-grid-section` as the smallest example):
```ts
@Component({
  selector: 'app-<name>-section',
  imports: [LocalizePipe /*, IconComponent, ButtonComponent, MediaUrlPipe */],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './<name>-section.component.html',
  styleUrl: './<name>-section.component.scss',
})
export class XSectionComponent {
  readonly content = input.required<Record<string, any>>();
}
```
- Root element: `<section class="sec sec--paper|sec--white|sec--blueprint on-dark">` +
  `<div class="container--wide">`; heading block `<header class="sec-head">`.
- Copy from `content()` only; static UI labels as `L(en, fr, ar)` + `| localize`.
- Zoneless: derived state as `computed`, interaction state as `signal`.
- SCSS: `@use 'mixins' as *;`, tokens only, logical properties. Keep under the 10 kB budget.
- Anything browser-only in `afterNextRender`; nothing in `onDestroy` that needs `window`.

## 2 — Renderer (`sections/section-renderer.component.ts` + `.html`)
Import the component into `imports: [...]` and add `@case ('<type>') { <app-…-section [content]="section.content" /> }`.

## 3 — Admin catalog (`admin/section-catalog.ts`)
Add a `SectionKind`: `type`, trilingual `label` + `description` (plain language — what the editor
sees in the "add section" picker), `group`, a 160×100 `wireframe` with the `W/b/l/img/rule` helpers,
and **`defaults` listing every field** (`LS()` for localized). The field editor renders only keys that
exist in the value — a field missing from defaults can never be filled in.

Then give every new key a label in `FIELD_LABELS` (`admin/admin-i18n.ts`, en/fr/ar).

## 4 — Document the shape (`docs/CONTENT-MODEL.md`)
Add a `### <type>` entry with the JSON shape and any behaviour (what empty fields do). Add the type to
the table in `docs/PROJECT-MAP.md`.

## 5 — Seed (optional) and verify
- If a page should ship with it, add it in `backend/prisma/seed.ts` (`L(en, fr, ar)`), then
  `cd backend && npm run seed`.
- `cd frontend && npx ng build` → zero errors/warnings.
- Admin: Pages → a page → "Add section" → the new type appears with its wireframe; add it; every
  field has a proper control and label; the live preview renders; save; it shows on the site.
- `visual-qa` skill: desktop, 390px, `/ar`.
- Finish with `record-work`.
