import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, normalize } from 'node:path';
import sharp from 'sharp';

/**
 * Responsive images, resized on demand.
 *
 *   GET /img/<width>/assets/images/x.webp   → a WebP of that width
 *   GET /img/<width>/uploads/<uuid>.jpg     → idem for admin uploads
 *
 * The site's <img srcset> (core/srcset.pipe.ts) lists these URLs, so a phone
 * downloads a ~60 KB 768px image instead of the ~400 KB 1920px original.
 * Results are cached on disk; any failure redirects to the original, so an
 * image can never break because of this route.
 */

/** Allowed widths — keep in sync with IMG_WIDTHS in src/app/core/srcset.pipe.ts. */
export const IMG_WIDTHS = [480, 768, 1080, 1440, 1920];

/** URL pattern registered in server.ts: width + an /assets or /uploads raster path. */
export const IMG_ROUTE = /^\/img\/(\d+)(\/(?:assets|uploads)\/[\w./-]+\.(?:jpe?g|png|webp))$/i;

const CACHE_DIR = process.env['IMG_CACHE_DIR'] ?? join(tmpdir(), 'ts2i-img');
// One image at a time per request is plenty for a vitrine; keep memory flat.
sharp.cache(false);
sharp.concurrency(1);

export function imageHandler(opts: { browserDistFolder: string; apiUrl: string }) {
  return async (req: Request, res: Response): Promise<void> => {
    const width = Number(req.params[0]);
    const src = String(req.params[1]);
    if (!IMG_WIDTHS.includes(width) || src.includes('..')) {
      res.redirect(302, src);
      return;
    }

    const cached = join(CACHE_DIR, createHash('sha1').update(`${width}:${src}`).digest('hex') + '.webp');
    const send = (body: Buffer) =>
      res.type('image/webp').set('Cache-Control', 'public, max-age=2592000').send(body);

    try {
      send(await readFile(cached));
      return;
    } catch {
      // not cached yet
    }

    try {
      const input = await loadSource(src, opts);
      const output = await sharp(input)
        .rotate() // honour EXIF orientation from phone photos
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 74 })
        .toBuffer();
      await mkdir(CACHE_DIR, { recursive: true });
      await writeFile(cached, output);
      send(output);
    } catch {
      res.redirect(302, src);
    }
  };
}

/** Static assets come from the build folder; uploads from the API's /uploads. */
async function loadSource(
  src: string,
  opts: { browserDistFolder: string; apiUrl: string },
): Promise<Buffer> {
  if (src.startsWith('/assets/')) {
    const file = normalize(join(opts.browserDistFolder, src));
    if (!file.startsWith(normalize(opts.browserDistFolder))) throw new Error('outside dist');
    return readFile(file);
  }
  const response = await fetch(opts.apiUrl + src);
  if (!response.ok) throw new Error(`upload ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}
