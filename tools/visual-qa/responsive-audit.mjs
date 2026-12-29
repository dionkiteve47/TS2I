#!/usr/bin/env node
/**
 * Responsive audit — loads every public page (and the admin, with --admin) at
 * phone / tablet widths in a real mobile viewport and reports what breaks:
 *
 *   overflow   the document scrolls sideways; lists the elements (or text) sticking out
 *   target     touch: under 44px tall or 24px wide · mouse: under 24×24 (inline text links exempt)
 *   tiny       visible text under 12px
 *   clipped    text cut off by an overflow:hidden box narrower than its content
 *
 *   node tools/visual-qa/responsive-audit.mjs [base=http://localhost:4700] [options]
 *     --widths=320,360,390,414,768,1024   viewports to test (height 844, or 1024 for ≥768)
 *     --langs=fr,ar                       languages
 *     --shots                             also save full-page screenshots to .shots/responsive/
 *     --admin                             include the admin (logs in with ADMIN_EMAIL/ADMIN_PASSWORD)
 *     --only=/contact                     restrict to paths containing this string
 *
 * Exit code 1 when any overflow is found (targets/tiny/clipped are warnings).
 */
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:4700').replace(/\/$/, '');
const opt = Object.fromEntries(
  args
    .filter((a) => a.startsWith('--'))
    .map((a) => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v ?? true];
    }),
);
const widths = String(opt.widths ?? '320,360,390,414,768,1024').split(',').map(Number);
const langs = String(opt.langs ?? 'fr,ar').split(',');

const CHROME =
  process.env.CHROME ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(
    (p) => existsSync(p),
  );

const publicPaths = ['', '/solutions', '/laser', '/realisations', '/a-propos', '/contact', '/page-inexistante'];
const adminPaths = ['/admin/login', '/admin/pages', '/admin/pages/:home', '/admin/projects', '/admin/projects/:first', '/admin/media', '/admin/settings', '/admin/submissions'];

async function firstProjectSlug() {
  try {
    const res = await fetch(`${base}/api/projects?limit=1`);
    const list = await res.json();
    return list[0]?.slug;
  } catch {
    return undefined;
  }
}

/** Runs in the page: returns the problems found at the current viewport. */
function auditPage() {
  const vw = document.documentElement.clientWidth;
  const touch = matchMedia('(pointer: coarse)').matches;
  const out = { overflow: [], target: [], tiny: [], clipped: [], scrollWidth: document.documentElement.scrollWidth, vw };

  const describe = (el) => {
    let s = el.tagName.toLowerCase();
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    if (cls.length) s += '.' + cls.join('.');
    const host = el.closest('[_nghost-ng-c0], [ng-version]') ? '' : '';
    let p = el.parentElement;
    let comp = '';
    while (p) {
      if (p.tagName.includes('-') && !p.tagName.startsWith('NG-')) {
        comp = p.tagName.toLowerCase();
        break;
      }
      p = p.parentElement;
    }
    return (comp ? comp + ' › ' : '') + s + host;
  };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  /** True when an ancestor clips horizontally, so sticking out of it is harmless. */
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(cs.overflowX)) {
        const r = p.getBoundingClientRect();
        if (r.right <= vw + 1 && r.left >= -1) return true;
      }
      if (cs.position === 'fixed') return false;
    }
    return false;
  };

  // 1. Horizontal overflow — outermost offenders only.
  if (out.scrollWidth > vw + 1 || true) {
    const offenders = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 || r.left < -1) {
        if (clippedByAncestor(el)) continue;
        if (r.left >= vw || r.right <= 0) continue; // parked off-canvas (drawer, sidebar)
        offenders.push(el);
      }
    }
    // Text wider than its own box (one long word in a big heading): the box stays
    // put, so the element rects above miss it — measure the text itself.
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !visible(el) || offenders.includes(el)) continue;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      const selfClips = /(hidden|clip)/.test(getComputedStyle(el).overflowX); // e.g. an ellipsis line
      if ((r.right > vw + 1 || r.left < -1) && r.left < vw && r.right > 0 && !selfClips && !clippedByAncestor(el)) {
        offenders.push(el);
      }
    }
    const outer = offenders.filter((el) => !offenders.some((o) => o !== el && o.contains(el)));
    for (const el of outer.slice(0, 8)) {
      const r = el.getBoundingClientRect();
      out.overflow.push(`${describe(el)}  [${Math.round(r.left)}→${Math.round(r.right)} of ${vw}]`);
    }
  }

  // 2. Tap targets.
  const seen = new Set();
  for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], summary, label[for]')) {
    if (!visible(el)) continue;
    if (el.closest('[aria-hidden=true]')) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > document.documentElement.scrollHeight) continue;
    if (r.right <= 0 || r.left >= vw) continue; // inside a parked off-canvas drawer
    // Inline links inside running text are exempt (WCAG 2.5.8 inline exception).
    if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, dd, td')) continue;
    if (el.type === 'checkbox' || el.type === 'radio') {
      const lab = el.closest('label') ?? document.querySelector(`label[for="${el.id}"]`);
      if (lab && lab.getBoundingClientRect().height >= 44) continue;
    }
    // Touch: 44px tall rows (a short word may be narrower, never under WCAG's 24px).
    // Mouse (desktop viewports): WCAG 2.5.8's 24×24 minimum.
    const small = touch ? r.height < 44 || r.width < 24 : r.height < 24 || r.width < 24;
    if (small) {
      const key = describe(el) + Math.round(r.width) + 'x' + Math.round(r.height);
      if (seen.has(key)) continue;
      seen.add(key);
      const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().slice(0, 24);
      out.target.push(`${describe(el)} "${label}" ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }

  // 3. Tiny text & 4. clipped text.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const tinySeen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || !visible(el) || el.closest('svg, [aria-hidden=true], script, style')) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 12) {
      const key = describe(el) + fs;
      if (!tinySeen.has(key)) {
        tinySeen.add(key);
        out.tiny.push(`${describe(el)} ${fs}px "${n.textContent.trim().slice(0, 30)}"`);
      }
    }
  }
  for (const el of document.body.querySelectorAll('*')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (!/(hidden|clip)/.test(cs.overflowX) || cs.textOverflow === 'ellipsis') continue;
    if (el.classList.contains('visually-hidden')) continue; // clipped on purpose
    // …or hidden the same way by a media query (e.g. footer headings on phones).
    if (el.clientWidth <= 1 && el.clientHeight <= 1 && cs.position === 'absolute') continue;
    if (el.scrollWidth > el.clientWidth + 2 && [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) {
      out.clipped.push(`${describe(el)} content ${el.scrollWidth} > box ${el.clientWidth}`);
    }
  }
  out.target = out.target.slice(0, 15);
  out.tiny = out.tiny.slice(0, 12);
  out.clipped = out.clipped.slice(0, 8);
  return out;
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] });
const shotsDir = '.shots/responsive';
if (opt.shots) mkdirSync(shotsDir, { recursive: true });

let token;
if (opt.admin) {
  const email = process.env.ADMIN_EMAIL ?? 'admin@ts2i.tn';
  const password = process.env.ADMIN_PASSWORD ?? 'ChangeMe!2026';
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  token = (await res.json()).token;
}

const slug = await firstProjectSlug();
/** Admin editor routes take database ids — resolve the placeholders. */
async function resolveAdmin(p) {
  if (!p.includes(':')) return p;
  const auth = { headers: { authorization: `Bearer ${token}` } };
  if (p.endsWith(':home')) {
    const pages = await (await fetch(`${base}/api/pages`)).json();
    return p.replace(':home', pages.find((x) => x.slug === 'home')?.id ?? '');
  }
  const projects = await (await fetch(`${base}/api/admin/projects`, auth)).json();
  return p.replace(':first', projects[0]?.id ?? '');
}
const admin = opt.admin ? await Promise.all(adminPaths.map(resolveAdmin)) : [];
const paths = [...publicPaths, ...(slug ? [`/realisations/${slug}`] : []), ...admin].filter(
  (p) => !opt.only || p.includes(opt.only),
);

let overflowCount = 0;
let warnCount = 0;
try {
  for (const lang of langs) {
    for (const path of paths) {
      for (const width of widths) {
        const page = await browser.newPage();
        await page.setViewport({ width, height: width >= 768 ? 1024 : 844, isMobile: width < 1024, hasTouch: width < 1024, deviceScaleFactor: 1 });
        if (token && !path.endsWith('/login')) {
          await page.evaluateOnNewDocument((t) => localStorage.setItem('ts2i_admin_token', t), token);
        }
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const url = `${base}/${lang}${path}`;
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 60_000 });
        await new Promise((r) => setTimeout(r, 900));
        // Scroll through so scroll-triggered states settle, then back up.
        await page.evaluate(async () => {
          for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 40));
          }
          window.scrollTo(0, 0);
        });
        await new Promise((r) => setTimeout(r, 300));
        const res = await page.evaluate(auditPage);
        const tag = `${lang}${path || '/'} @${width}`;
        const problems = [];
        if (res.overflow.length && res.scrollWidth > res.vw + 1) {
          overflowCount++;
          problems.push(`  ✗ OVERFLOW scrollWidth ${res.scrollWidth} > ${res.vw}`, ...res.overflow.map((o) => '      ' + o));
        } else if (res.overflow.length) {
          problems.push('  · sticks out (no page scroll):', ...res.overflow.map((o) => '      ' + o));
        }
        if (res.target.length) problems.push('  · small targets:', ...res.target.map((o) => '      ' + o));
        if (res.tiny.length) problems.push('  · tiny text:', ...res.tiny.map((o) => '      ' + o));
        if (res.clipped.length) problems.push('  · clipped:', ...res.clipped.map((o) => '      ' + o));
        if (errors.length) problems.push('  ✗ page errors: ' + errors.join(' | '));
        warnCount += res.target.length + res.tiny.length + res.clipped.length;
        console.log((problems.length ? '▲ ' : '✓ ') + tag);
        if (problems.length) console.log(problems.join('\n'));
        if (opt.shots) {
          const name = `${lang}${(path || '/home').replace(/\//g, '_')}-${width}.png`;
          await page.screenshot({ path: `${shotsDir}/${name}`, fullPage: true });
        }
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
console.log(`\n${overflowCount} overflowing page/width combos, ${warnCount} warnings.`);
process.exitCode = overflowCount ? 1 : 0;
