# Source

Official Angular agent skill, vendored unmodified from
[angular/skills](https://github.com/angular/skills) (snapshot of
`angular/angular/skills/dev-skills/angular-developer`) at commit
`d2cdd2cfeeb2301e5b30b80d3094e2cbd48aae7a` (2026-11-06). MIT — Copyright 2026 Google LLC.

## TS2I notes (read with the skill)
- This project is on **Angular 21** (see docs/DECISIONS.md D2). Guidance marked v22+ — Signal Forms
  as the default, OnPush as the implicit default — does not apply yet: forms here are Reactive Forms,
  and components declare `ChangeDetectionStrategy.OnPush` explicitly.
- The app is **zoneless** and SSR'd with `AngularNodeAppEngine` — the skill's SSR and hydration
  references apply directly. Also read docs/RULES.md → "Angular 21".
- Component file naming stays `*.component.ts` (kept from BIS), not the v20 suffix-less style.
- Update with `npx skills update` or by re-copying from the upstream repo; keep this file.
