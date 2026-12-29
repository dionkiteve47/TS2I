---
name: visual-qa
description: See the running TS2I site the way a visitor does — real-time screenshots with the locally installed Chrome at desktop, true 390px mobile, Arabic RTL and reduced motion, plus page-error capture. Use after any visual change, before calling UI work done, and whenever asked to "check", "look at" or "screenshot" the site.
---

# Visual QA

A picture is worth a thousand tokens — and the only way to catch layout, RTL and animation bugs.

## The tool
`tools/visual-qa/shoot.mjs` (puppeteer-core + the installed Chrome; no browser download).
First time: `cd tools/visual-qa && npm_config_registry=http://localhost:4873/ npm install`.

```bash
node tools/visual-qa/shoot.mjs http://localhost:4700/fr .shots/home.png                 # 1440×900
node tools/visual-qa/shoot.mjs http://localhost:4700/fr .shots/home.png --full          # whole page
node tools/visual-qa/shoot.mjs http://localhost:4700/fr .shots/m.png --width=390 --height=844 --mobile --full
node tools/visual-qa/shoot.mjs http://localhost:4700/ar .shots/ar.png --full            # RTL
node tools/visual-qa/shoot.mjs http://localhost:4700/fr .shots/rm.png --reduced-motion
node tools/visual-qa/shoot.mjs http://localhost:4700/fr .shots/hero.png --at=1600,4000,9000   # animation frames
```
Exit code 2 = the page logged errors (printed). `.shots/` is gitignored.
Big images: crop/stack with Pillow before reading them (`python -c "from PIL import Image; …"`).

## End-to-end smoke test
```bash
node tools/visual-qa/smoke.mjs http://localhost:4700            # or the tunnel URL
```
18 public pages (6 × FR/EN/AR, HTTP 200 + an `<h1>`), a case study, a **real quote submission**,
admin login, page editor, réalisations + project editor, and the quote in the inbox. Screenshots in
`.shots/smoke/`. Delete the "smoke test" request from Admin → Demandes on a client-facing instance.

## Responsive audit (every layout change)
```bash
node tools/visual-qa/responsive-audit.mjs http://localhost:4700            # FR+AR × 320…1024, all pages
node tools/visual-qa/responsive-audit.mjs http://localhost:4700 --shots    # + full-page PNGs in .shots/responsive/
MSYS_NO_PATHCONV=1 node tools/visual-qa/responsive-audit.mjs http://localhost:4700 --admin --only=/admin
```
Reports sideways overflow (elements *and* text), touch targets (< 44px tall on touch, < 24px with a
mouse), text < 12px and clipped text. Exit 1 on overflow. Target state for the public site:
**0 overflow, 0 warnings**. Fixed UI (dock, drawer) is only visible in viewport shots, not `--full`.

## Page length on a phone (any change that adds or grows content)
```bash
node tools/visual-qa/page-length.mjs http://localhost:4700                 # 390×844, FR: screens per page + px per section
node tools/visual-qa/page-length.mjs http://localhost:4700 --lang=ar --json=.shots/len-ar.json
```
Compare against the reference numbers in the script's header. A section that grew on a phone needs
a compact phone layout (`DESIGN-SYSTEM.md` → Phone compaction), not just a narrower desktop one.

## Pitfalls (each cost time once)
- **`chrome --headless --screenshot --virtual-time-budget`** (`scripts/shot.sh`) freezes
  `requestAnimationFrame` — the hero looks stuck on its first frame. Fine for static pages only.
- **Chrome's `--window-size` has a ~500px minimum**: a "390px" CLI shot is really 500px cropped and
  looks like horizontal overflow. Use `--width=390 --mobile` in shoot.mjs.
- Cross-origin iframes under virtual time get throttled — don't judge animations through them.
- Lazy images below the fold may be blank in a `--full` shot taken too early; add `--wait=4000`.

## Checklist per change
1. Desktop 1440 — hierarchy, alignment to the container, nothing default-looking.
2. Mobile — `responsive-audit.mjs` clean; at 390 look at the drawer (open it), the action dock
   after scrolling, swipe rails, and 844×390 landscape.
3. `/ar` — mirrored layout, Kufi font, arrows/chevrons flipped, no clipped text.
4. Reduced motion — hero shows the finished drawing; nothing hidden behind an animation.
5. Hydration — `--wait=300` shot shows content, not a spinner.
6. The section in the admin preview (Pages → page → open the section).

Then judge it against `docs/DESIGN-SYSTEM.md` and the `frontend-design` skill: remove one accessory.
