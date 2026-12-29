#!/usr/bin/env node
/**
 * Real-time screenshots of the running site, using the Chrome already installed
 * on the machine (puppeteer-core: no browser download).
 *
 * Why not `chrome --headless --screenshot`: its --virtual-time-budget stops
 * issuing animation frames, so anything driven by requestAnimationFrame (the
 * hero's laser cut) freezes on its first frame. This waits in real time.
 *
 *   node tools/visual-qa/shoot.mjs <url> <out.png> [options]
 *     --width=1440 --height=900   viewport (true mobile: --width=390 --mobile)
 *     --wait=1500                 ms to wait after load before the shot
 *     --full                      capture the full scrollable page
 *     --reduced-motion            emulate prefers-reduced-motion: reduce
 *     --at=1500,4000,9000         several shots of the same load (out-1500.png …)
 */
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const [url, out, ...rest] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: shoot.mjs <url> <out.png> [--width= --height= --wait= --full --mobile --reduced-motion --at=a,b,c]');
  process.exit(1);
}
const opt = Object.fromEntries(
  rest.map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);

const CHROME =
  process.env.CHROME ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(
    (p) => existsSync(p),
  );

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--hide-scrollbars'] });
try {
  const page = await browser.newPage();
  await page.setViewport({
    width: Number(opt.width ?? 1440),
    height: Number(opt.height ?? 900),
    isMobile: !!opt.mobile,
    hasTouch: !!opt.mobile,
    deviceScaleFactor: 1,
  });
  if (opt['reduced-motion']) {
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  }
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  const started = Date.now();
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60_000 });

  const stamps = opt.at ? String(opt.at).split(',').map(Number) : [Number(opt.wait ?? 1500)];
  for (const t of stamps) {
    const remaining = t - (Date.now() - started);
    if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
    const file = stamps.length > 1 ? out.replace(/\.png$/, `-${t}.png`) : out;
    await page.screenshot({ path: file, fullPage: !!opt.full });
    console.log(file);
  }
  if (errors.length) {
    console.error('Page errors:\n  ' + errors.join('\n  '));
    process.exitCode = 2;
  }
} finally {
  await browser.close();
}
