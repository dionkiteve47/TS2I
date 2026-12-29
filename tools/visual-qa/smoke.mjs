#!/usr/bin/env node
/**
 * End-to-end smoke test of a running TS2I stack (local or through the tunnel):
 *   public pages × 3 languages → quote form submission → admin login →
 *   pages / réalisations / project editor / submissions inbox.
 * Screenshots land in --out (default .shots/smoke). Exit 1 on any failure.
 *
 *   node tools/visual-qa/smoke.mjs http://localhost:4700 [--out=.shots/smoke]
 *   ADMIN_EMAIL=… ADMIN_PASSWORD=… node tools/visual-qa/smoke.mjs https://<tunnel>
 *
 * It SUBMITS A REAL QUOTE REQUEST (tagged "smoke test") — delete it from the
 * inbox afterwards on a client-facing instance.
 */
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';

const base = (process.argv[2] ?? 'http://localhost:4700').replace(/\/+$/, '');
const out = (process.argv.find((a) => a.startsWith('--out=')) ?? '--out=.shots/smoke').slice(6);
const email = process.env.ADMIN_EMAIL ?? 'admin@ts2i.tn';
const password = process.env.ADMIN_PASSWORD ?? 'ChangeMe!2026';
mkdirSync(out, { recursive: true });

const CHROME = process.env.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(existsSync);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

const failures = [];
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

async function step(name, fn) {
  try {
    await fn();
    console.log('ok   ', name);
  } catch (e) {
    failures.push(name);
    console.log('FAIL ', name, '—', e.message.split('\n')[0]);
    await page.screenshot({ path: `${out}/FAIL-${name.replace(/\W+/g, '-')}.png` }).catch(() => {});
  }
}

const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });

// ── Public ───────────────────────────────────────────────────
for (const lang of ['fr', 'en', 'ar']) {
  for (const path of ['', '/solutions', '/laser', '/realisations', '/a-propos', '/contact']) {
    await step(`public ${lang}${path || '/'}`, async () => {
      const res = await page.goto(`${base}/${lang}${path}`, { waitUntil: 'networkidle0' });
      if (res?.status() !== 200) throw new Error(`HTTP ${res?.status()}`);
      const h1 = await page.$eval('h1', (el) => el.textContent?.trim() ?? '');
      if (!h1) throw new Error('no <h1>');
    });
  }
}

await step('case study + next link', async () => {
  await page.goto(`${base}/fr/realisations`, { waitUntil: 'networkidle0' });
  await page.click('app-project-card a');
  await page.waitForSelector('.pd__sheet', { timeout: 10_000 });
  await shot('case-study');
});

await step('quote form submits', async () => {
  await page.goto(`${base}/fr/contact#devis`, { waitUntil: 'networkidle0' });
  await page.type('input[formcontrolname=name]', 'Test automatique (smoke test)');
  await page.type('input[formcontrolname=company]', 'TS2I QA');
  await page.type('input[formcontrolname=email]', 'smoke-test@example.com');
  await page.type('input[formcontrolname=phone]', '+216 00 000 000');
  await page.type('textarea[formcontrolname=message]', 'Demande de test envoyée par tools/visual-qa/smoke.mjs — à supprimer.');
  await page.click('app-quote-form button[type=submit]');
  await page.waitForSelector('.qf__done', { timeout: 15_000 });
  await shot('quote-sent');
});

// ── Admin ────────────────────────────────────────────────────
await step('admin login', async () => {
  await page.goto(`${base}/fr/admin/login`, { waitUntil: 'networkidle0' });
  await page.type('input[name=email]', email);
  await page.type('input[name=password]', password);
  await Promise.all([page.waitForFunction(() => location.pathname.endsWith('/admin/pages'), { timeout: 15_000 }), page.click('button[type=submit]')]);
  await page.waitForSelector('.ap__card', { timeout: 10_000 });
  await shot('admin-pages');
});

await step('admin page editor', async () => {
  await page.click('.ap__card');
  await page.waitForFunction(() => /\/admin\/pages\/.+/.test(location.pathname), { timeout: 10_000 });
  await new Promise((r) => setTimeout(r, 1500));
  await shot('admin-page-editor');
});

await step('admin réalisations', async () => {
  await page.goto(`${base}/fr/admin/projects`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.apr__row', { timeout: 10_000 });
  await shot('admin-projects');
  await page.click('.apr__title');
  await page.waitForSelector('app-field-editor', { timeout: 10_000 });
  await new Promise((r) => setTimeout(r, 800));
  await shot('admin-project-editor');
});

await step('admin inbox shows the quote', async () => {
  await page.goto(`${base}/fr/admin/submissions`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.body.innerText.includes('smoke test'), { timeout: 10_000 });
  await shot('admin-submissions');
});

await browser.close();
if (errors.length) console.log('\nPage errors:\n  ' + [...new Set(errors)].join('\n  '));
console.log(failures.length ? `\n${failures.length} step(s) failed` : '\nAll steps passed');
process.exit(failures.length ? 1 : 0);
