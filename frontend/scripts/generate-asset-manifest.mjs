/**
 * Scans `public/assets` for images and writes `public/assets/asset-manifest.json`.
 *
 * The admin image picker reads that manifest to let non-technical editors browse
 * the photos that ship with the site (they can't be listed at runtime: the backend
 * container has no access to the frontend's assets, and `ng serve` doesn't run
 * `server.ts`). Runs automatically before `dev` and `build`.
 */
import { readdir, writeFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const ASSETS_DIR = join(ROOT, 'public', 'assets');
const OUT = join(ASSETS_DIR, 'asset-manifest.json');

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']);

/** Human label from a filename: `hero-campus.jpg` → `Hero campus`. */
const labelOf = (filename) =>
  filename
    .replace(extname(filename), '')
    .replace(/[-_]+/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (IMAGE_EXT.has(extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

const files = await walk(ASSETS_DIR);

// Editors are almost always after a photo; brand marks (the crest) are a rare
// pick, so they sort last rather than leading the picker.
const FOLDER_ORDER = ['photos', 'root', 'brand'];
const folderRank = (folder) => {
  const i = FOLDER_ORDER.indexOf(folder);
  return i === -1 ? FOLDER_ORDER.length - 1 : i;
};

const items = files
  .map((full) => {
    const rel = relative(ASSETS_DIR, full).split(/[\\/]/);
    const filename = rel[rel.length - 1];
    return {
      path: `/assets/${rel.join('/')}`,
      filename,
      label: labelOf(filename),
      // Top-level folder under assets/ ("photos", "brand", …) — used to group the picker.
      folder: rel.length > 1 ? rel[0] : 'root',
    };
  })
  .sort(
    (a, b) =>
      folderRank(a.folder) - folderRank(b.folder) ||
      a.filename.localeCompare(b.filename, undefined, { numeric: true }),
  );

await writeFile(OUT, `${JSON.stringify({ items }, null, 2)}\n`, 'utf8');
console.log(`asset-manifest.json — ${items.length} images`);
