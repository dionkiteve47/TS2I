#!/usr/bin/env node
/**
 * How long is each page on a phone? Total scroll height (in screens) and the
 * height of every section, so a mobile-compaction change can be measured
 * instead of eyeballed — and a regression (a section that grew) spotted.
 *
 *   node tools/visual-qa/page-length.mjs <base> [options]
 *     --width=390 --height=844   phone viewport (touch, mobile)
 *     --lang=fr                  fr | en | ar
 *     --json=out.json            save the numbers (compare two runs)
 *     --shots=dir                also save a full-page PNG per page
 *
 * Reference at 390px FR (2026-11-07, after the mobile compaction pass):
 * home 7.0 screens, solutions 5.4, laser 5.3, réalisations 3.0, à propos 3.8,
 * contact 3.1, case study 3.3; footer 677px.
 */
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const [base = 'http://localhost:4700', ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(
  rest.map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);
const width = Number(opt.width ?? 390);
const height = Number(opt.height ?? 844);
const lang = opt.lang ?? 'fr';
const paths = ['', '/solutions', '/laser', '/realisations', '/a-propos', '/contact'];

const CHROME =
  process.env.CHROME ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(
    (p) => existsSync(p),
  );

// One case study too: the first published project.
try {
  const res = await (await fetch(base + '/api/projects')).json();
  const slug = (res.data ?? res)[0]?.slug;
  if (slug) paths.push('/realisations/' + slug);
} catch {
  /* API unreachable — CMS pages only */
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] });
const results = {};
try {
  const page = await browser.newPage();
  await page.setViewport({ width, height, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  for (const p of paths) {
    const url = `${base}/${lang}${p}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60_000 });
    await new Promise((r) => setTimeout(r, 1000));
    const data = await page.evaluate(() => {
      const px = (el) => (el ? Math.round(el.getBoundingClientRect().height) : 0);
      const sections = [...document.querySelectorAll('app-section-renderer > *, app-project-detail')]
        .map((el) => [el.tagName.toLowerCase().replace(/^app-|-section$/g, ''), px(el)])
        .filter(([, h]) => h > 1);
      return {
        total: document.documentElement.scrollHeight,
        footer: px(document.querySelector('app-footer')),
        sections,
      };
    });
    results[p || '/'] = data;
    if (opt.shots) {
      mkdirSync(opt.shots, { recursive: true });
      await page.screenshot({ path: `${opt.shots}/${lang}${(p || '/home').replace(/\//g, '_')}.png`, fullPage: true });
    }
    console.log(`\n${url}  ${data.total}px = ${(data.total / height).toFixed(1)} screens  (footer ${data.footer})`);
    for (const [name, h] of data.sections) console.log(`  ${String(h).padStart(5)}  ${name}`);
  }
} finally {
  await browser.close();
}
if (opt.json) writeFileSync(opt.json, JSON.stringify(results, null, 2));
