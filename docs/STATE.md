# State — what works, what is in flight, what is owed

**Last updated**: 2026-11-07 · **Status**: v0 demo complete, fully responsive, phone-compact — 6 pages + 8 demo
réalisations in FR/EN/AR, admin CMS working (also on a phone), Docker stack + Cloudflare quick
tunnel. Not deployed to a domain.

Rolling window: keep it short (≤ 8 KB). The full story of every change is in `CHANGELOG.md`.

## Works today
- Public site: home (laser hero), solutions, découpe laser, réalisations (filters), case-study pages,
  à propos, contact + quote form; 404 with real status; sitemap/robots; FR/EN/AR with RTL.
- Admin: pages/sections with live preview, réalisations CRUD + ordering + flags, media, settings
  (incl. switching each language on/off), submissions inbox. Login `admin@ts2i.tn` /
  `ChangeMe!2026` (seed — change it).
- Responsive: 320–1024 px, FR + AR, public + admin — `tools/visual-qa/responsive-audit.mjs` reports
  0 overflow / 0 warnings on the public site. Phone action dock, swipe rails, responsive images (R7).
  Phone pages 30–60% shorter (home 7.0 screens at 390px) — `tools/visual-qa/page-length.mjs`.
  Emulated Chrome only — a real-device pass is R16.
- Verified: desktop 1440, true-390px mobile, Arabic RTL, hydration without re-fetch, real-time
  hero animation; **end-to-end smoke test 24/24 through the public tunnel** (`tools/visual-qa/smoke.mjs`
  — it submits a real quote: delete it from Demandes afterwards); backend tests 16/16, lint clean;
  frontend build 0 warnings.

## Owed — client content to validate (everything below is DEMO content)
- [ ] **Phone, e-mail, WhatsApp** — seeded `+216 00 000 000`, `contact@ts2i.tn` (Settings → Contact)
- [ ] **Exact address + map pin** — seeded "Ben Arous, Tunisie" + a Google Maps search embed
- [ ] **Opening hours** — seeded Mon–Fri 8–17, Sat 8–13
- [ ] **Réalisations** — the 8 projects, their specs (lengths, quantities, I/O counts…), years and
      sectors are illustrative. Replace with real jobs (Admin → Réalisations) or hide them.
- [ ] **Laser capabilities** — the user confirmed plexiglass, cloth, plastics, wood/MDF 5 mm.
      Leather, card, "flame-polished edges", file formats and the PVC refusal are typical CO₂-shop
      practice, to confirm. Machine bed size/power unknown (roadmap R15).
- [ ] **Sectors served** (6 listed) and the "how we work" commitments (À propos)
- [ ] **Photos** — 21 Wikimedia Commons placeholders (`frontend/public/assets/images/CREDITS.md`) → R3
- [ ] **Logo as vector** (the mark is traced from a 256-px PNG) → R3
- [ ] **Facebook page URL** (the founder posts there) and any other social links
- [ ] **Domain + hosting** → DEPLOYMENT.md, R9; SMTP mailbox for form e-mails

## Owed — engineering
- [ ] Repository has no remote/commit yet — first commit when the user asks; then CI (R10)
- [ ] Production deploy (R9) — files ready, server not chosen

## In flight / recent
- 2026-11-07 — Languages switchable on/off from Admin → Paramètres → Langues (`CHANGELOG.md`, D13).
- 2026-11-07 — Mobile compaction: phones fold, pack or drop what desktop can afford (`CHANGELOG.md`).
- 2026-11-06 — Fully responsive pass + R7 responsive images (`CHANGELOG.md`).
- 2026-11-06 — Project bootstrapped: BIS back office forked, new "bureau d'études" front office,
  Project collection, Docker + tunnel, docs + skills foundation (`CHANGELOG.md`).
