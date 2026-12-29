#!/usr/bin/env node
/**
 * doc-check - keeps the "document every change" rule from depending on memory.
 *
 *   node .claude/tools/doc-check.mjs          # human-readable report
 *   node .claude/tools/doc-check.mjs --hook   # Stop-hook mode: silent unless docs are owed
 *
 * Two jobs:
 *   1. Has code/config/content changed in the working tree without a matching doc change?
 *      -> point at the `record-work` skill.
 *   2. Are the docs that are read EVERY session still within budget?
 *      -> a doc creeping over budget is a permanent per-conversation token cost.
 *
 * Wired as a Stop hook in .claude/settings.json, so it fires when a work session ends.
 */
import { execSync } from 'node:child_process';
import { statSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
const HOOK = process.argv.includes('--hook');

/** Docs loaded every session: their size is the floor of every conversation. */
const BUDGET = {
  'CLAUDE.md': 9 * 1024,
  // A loose STATE budget is what let BIS's (and ImagineLab's) grow into a second changelog.
  'docs/STATE.md': 8 * 1024,
  'docs/PROJECT-MAP.md': 12 * 1024,
};

/** Paths that, when changed, oblige a doc update. */
const CODE = /^(backend|frontend|scripts|tools)\/|^(docker-compose|Caddyfile|\.github)/;
/** Paths that count as documenting. */
const DOCS = /^(docs\/|CLAUDE\.md|README\.md|\.claude\/)/;

const git = (args) => {
  try {
    return execSync(`git ${args}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
};

const KB = (b) => (b / 1024).toFixed(1) + ' KB';
const size = (f) => (existsSync(resolve(ROOT, f)) ? statSync(resolve(ROOT, f)).size : 0);

// --- 1. uncommitted work: code touched, docs not? -------------------------
// `-uall` so untracked files are listed individually; without it git collapses a new
// directory to "backend/" and the report names a folder instead of the files in it.
const changed = git('status --porcelain -uall')
  .split('\n')
  .map((l) => l.slice(3).trim())
  .filter(Boolean)
  // `git status` renders renames as "old -> new"; we want the destination.
  .map((p) => (p.includes(' -> ') ? p.split(' -> ')[1] : p))
  .map((p) => p.replace(/^"|"$/g, ''));

const codeChanged = changed.filter((f) => CODE.test(f));
const docsChanged = changed.filter((f) => DOCS.test(f));
const owed = codeChanged.length > 0 && docsChanged.length === 0;

// --- 2. boot-load budget --------------------------------------------------
const over = Object.entries(BUDGET)
  .map(([f, b]) => ({ file: f, bytes: size(f), budget: b }))
  .filter((r) => r.bytes > r.budget);

// --- report ---------------------------------------------------------------
const lines = [];

if (owed) {
  lines.push(
    'Docs owed: ' + codeChanged.length + ' code/config file(s) changed, no doc change alongside.',
    '  ' + codeChanged.slice(0, 8).join(', ') + (codeChanged.length > 8 ? ', …' : ''),
    '  This project documents every change in the same commit. Run the `record-work` skill:',
    '  CHANGELOG entry -> STATE.md headline -> roadmap tick -> PROJECT-MAP if something new exists.',
  );
}

for (const r of over) {
  lines.push(
    'Over budget: ' + r.file + ' is ' + KB(r.bytes) + ' (budget ' + KB(r.budget) + ').',
    '  It is read every session, so this is a permanent token cost. Move the prose to docs/CHANGELOG.md.',
  );
}

if (HOOK) {
  // Silence is the common case; only speak when something is actually owed.
  if (lines.length) {
    console.error(lines.join('\n'));
    process.exit(2); // surface the message to the agent
  }
  process.exit(0);
}

// Human-readable mode always prints something useful.
console.log('BOOT LOAD — read every session');
let total = 0;
for (const [f, b] of Object.entries(BUDGET)) {
  const s = size(f);
  total += s;
  console.log('  ' + f.padEnd(22) + KB(s).padStart(9) + '  budget ' + KB(b).padStart(9) + (s > b ? '  OVER' : '  ok'));
}
console.log('  ' + '-'.repeat(52));
console.log('  ~' + Math.round(total / 4).toLocaleString() + ' tokens before any source file is opened.\n');

if (lines.length) console.log(lines.join('\n'));
else console.log('Docs are in step with the working tree, and every boot doc is within budget.');
