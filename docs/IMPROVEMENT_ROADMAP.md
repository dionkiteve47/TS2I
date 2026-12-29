# Improvement roadmap

Numbered backlog. Work one item at a time; tick it (`☐` → `☑`) with a result note, and record the
work with the `record-work` skill. New items go here — not in STATE.md, not in a new file.
Tags: 🔴 before launch · 🟠 soon · ⚪ later.

### ☐ R1. 🟠 Upgrade to Angular 22
Needs Node ≥ 24.15 on the dev machine (24.14 today; shared with BIS/ImagineLab). Then
`npx ng update @angular/core@22 @angular/cli@22`. Watch: OnPush becomes the default component
strategy (already used everywhere), Signal Forms become stable (the quote form could move to them).

### ☐ R2. ⚪ NestJS 12
New major; check the migration guide (ESM, Express/Fastify majors) before bumping. No functional need today.

### ☐ R3. 🔴 Real photography and logo
Replace the 21 placeholder photos (`public/assets/images`, `CREDITS.md`) with TS2I's workshop,
machines and finished work; get the logo as SVG/AI to replace the traced mark. Photos can be uploaded
from Admin → Médias — no code change.

### ☐ R4. 🟠 Attach a cahier des charges / drawing to the quote form
PDF, DXF, images up to ~10 MB. Needs private storage (not `/uploads`, which is public), type + size
validation, ideally a ClamAV scan (ImagineLab has a clamav container to copy), and a download link in
the admin inbox.

### ☐ R5. 🟠 Stable demo URL — named Cloudflare tunnel
Quick-tunnel URLs change on every restart. A named tunnel on the client's domain gives a fixed
preview URL (`LOCAL-STACK.md` → "The tunnel URL is ephemeral").

### ☐ R6. ⚪ Self-host fonts
Archivo + Noto Kufi Arabic from Google Fonts today; self-hosting allows a stricter CSP and removes a
third-party request.

### ☑ R7. 🟠 Responsive images
Done 2026-11-06: `/img/<w>/…` resizer on the SSR server (sharp, disk cache) + `srcset` pipe on every
public image (D12). Phone page weight ~3 MB → ~1 MB. Possible follow-up: AVIF, and a persistent
cache volume in production (today the cache lives in the container's tmp dir).

### ☐ R8. ⚪ Admin token in an httpOnly cookie
JWT is in `localStorage` (inherited from BIS, roadmap A4 there).

### ☐ R9. 🔴 Production server + backups
Pick the VPS, deploy per `DEPLOYMENT.md`, port BIS's nightly `pg_dump` + restore drill, back up `ts2i_uploads`.

### ☐ R10. 🟠 CI
Port BIS's `.github/workflows/ci.yml` (lint, typecheck, build, unit tests) and the gitleaks secret
scan once the repository has a remote.

### ☐ R11. ⚪ End-to-end smoke tests
Started: `tools/visual-qa/smoke.mjs` (pages × 3 languages, quote form, admin login, editors, inbox).
Still to add: edit + save a section, project create/delete, run it in CI against a compose stack,
and clean up the quote it submits automatically.

### ☐ R12. 🟠 Structured data
`LocalBusiness`/`Organization` JSON-LD (address, phone, hours, geo) from the `contact` setting, and
`CreativeWork` for case studies.

### ☐ R13. ⚪ Drag-and-drop ordering in the admin
Sections and réalisations reorder with ↑/↓ today.

### ☐ R14. ⚪ Deep-linkable project filters
`/realisations?metier=laser` so the laser page and ads can link to a filtered list.

### ☐ R15. ⚪ Machine park section
A section type for TS2I's own equipment (laser bed size, power, CNC capacities) once the client
supplies verified specifications — deliberately not invented for the demo.

### ☐ R16. ⚪ Real-device pass
Responsive work is verified in emulated Chrome (`responsive-audit.mjs`, 320–1024, touch). Check once on
a real iPhone (Safari: safe areas, dock vs. keyboard, `hyphens`) and a mid-range Android before launch.
