# CLAUDE.md — TS2I · site vitrine

> Read this first every session. It is the map; detail lives in `docs/` (index below).
> Then read `docs/STATE.md` — what works, what is in flight, what is owed.

## What this is
Showcase website + admin CMS for **TS2I — Technique Solution et Innovation Industriel**, a design
office and workshop in **Ben Arous, Tunisia**: special machines built to a client's *cahier des
charges*, industrial automation, industrial maintenance, and a CO₂ **laser cutting/engraving**
service (plexiglass, wood/MDF ≤ 5 mm, textile, plastics).

**Scope = public vitrine + admin CMS.** Every public page, every réalisation and every global
setting is editable from the admin. Trilingual **FR (default) / EN / AR (RTL)**.

## Stack
- **Frontend** `frontend/` — Angular **21** (standalone, **zoneless**, SSR via `AngularNodeAppEngine`),
  bespoke SCSS "bureau d'études" design system. Each component = separate `.ts` + `.html` + `.scss`.
- **Backend** `backend/` — NestJS 11 + Prisma 7 (pg driver adapter, engine-free) + PostgreSQL 16.
- **Infra** — Docker Compose project `ts2i` + Cloudflare quick tunnel (same pattern as BIS / ImagineLab).
- Back-office logic forked from `C:\Projects\BIS`; the public front office is new.

## Run it
```bash
docker compose up -d --build                          # db + api + site + tunnel
docker logs ts2i-tunnel 2>&1 | grep trycloudflare     # public demo URL
```
Site `http://localhost:4700/fr` · Admin `/fr/admin` (`admin@ts2i.tn` / `ChangeMe!2026`, seeded) ·
API `http://localhost:3700/api` · Postgres `127.0.0.1:5544`. Host dev loop and every detail:
`docs/LOCAL-STACK.md`, or the `run-demo` skill.

## Hard rules (full list: `docs/RULES.md`)
- **Zoneless**: component state lives in **signals**. A plain field set inside `subscribe()` never
  re-renders. Browser-only work goes in `afterNextRender`; `onDestroy` runs on the server too.
- **API URLs are relative (`/api/...`) on browser AND server** — `core/server-api-backend.ts` points
  SSR at the API. An absolute server URL breaks the HTTP transfer cache (content flashes to a spinner).
- **Pages are data**: Page → ordered Sections (`type` + `content` JSON). New section type = component +
  `section-renderer` case + `admin/section-catalog.ts` entry + `docs/CONTENT-MODEL.md` shape. Use the
  `new-section-type` skill.
- **Réalisations are a collection** (`Project` model, Admin → Réalisations), not section content.
- **Never hardcode page copy.** UI labels are `L(en, fr, ar)` + `| localize` — argument order is
  **en, fr, ar** everywhere, even though FR is the default language.
- **Admin is for non-technical editors**: controls chosen by key name in `admin/field-schema.ts`;
  never expose paths or type names; every FieldEditor emit spreads the original object.
- **Styling**: tokens from `frontend/src/styles/_tokens.scss` only; logical properties for RTL;
  `@use 'mixins' as *;` for breakpoints/typography helpers. Design rationale: `docs/DESIGN-SYSTEM.md`.
- **Admin auth**: single JWT admin; public reads open, every write guarded.

## Environment gotchas
- **npm SSL bug on this machine** — install through the host Verdaccio proxy:
  `npm_config_registry=http://localhost:4873/ npm install`. Docker builds use it via the gitignored
  `docker-compose.override.yml` (copy from `.example`).
- **Node 24.14** here; Angular 22 needs ≥ 24.15 → the project is on Angular 21 LTS (`docs/DECISIONS.md`).
- **Bash heredocs containing backticks** break this tool's shell wrapper — write scripts with the
  Write tool, then run them.
- **Headless `chrome --screenshot --virtual-time-budget` freezes rAF animations.** Use
  `node tools/visual-qa/shoot.mjs` (real time) — the `visual-qa` skill.
- PowerShell `Invoke-RestMethod` sends ISO-8859-1 — Arabic becomes `?`. Send UTF-8 bytes (see BIS notes).

## Docs — `docs/`
| Question | Doc |
|---|---|
| Where does X live? API surface? Section types? | `PROJECT-MAP.md` |
| Why is it shaped this way? SSR/proxy/data flow | `ARCHITECTURE.md` |
| Exact `content` shape of a section / settings / Project | `CONTENT-MODEL.md` |
| Palette, type, layout devices, motion, logo, imagery | `DESIGN-SYSTEM.md` |
| Conventions in full | `RULES.md` |
| Decisions + rejected alternatives | `DECISIONS.md` |
| What works / in flight / owed (incl. client content to validate) | `STATE.md` |
| Every change, dated, with traps (search it, never read whole) | `CHANGELOG.md` |
| Docker stack, ports, tunnel, Verdaccio | `LOCAL-STACK.md` |
| Production plan (VPS + Caddy) | `DEPLOYMENT.md` |
| Numbered backlog | `IMPROVEMENT_ROADMAP.md` |

## Skills — `.claude/skills/` (use instead of re-deriving)
| Skill | For |
|---|---|
| `record-work` | End of every session that changed something: CHANGELOG + STATE (+ map/model) |
| `new-section-type` | The four-place ritual for a new CMS section |
| `verify-build` | Build/lint/test gauntlet + the runtime traps a green build misses |
| `visual-qa` | Real-time screenshots: desktop, true mobile, Arabic RTL, reduced motion |
| `run-demo` | Docker stack + Cloudflare tunnel, start to public URL, troubleshooting |
| `frontend-design` | Anthropic's design skill, with TS2I overrides — read before any UI work |
| `angular-developer` | Official Angular skill (v20+ guidance; project is on 21) |

## Document every change (non-negotiable)
Any session that changes code, config, content or infra ends with the **`record-work`** skill — docs
ship in the same commit. A `Stop` hook (`.claude/tools/doc-check.mjs`) flags code changes with no doc
change and boot docs over budget. Commit only when the user asks.
