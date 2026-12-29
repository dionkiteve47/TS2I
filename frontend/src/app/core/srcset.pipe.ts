import { isDevMode, Pipe, PipeTransform } from '@angular/core';

/** Widths served by the SSR server's /img route — keep in sync with src/image-resizer.ts. */
export const IMG_WIDTHS = [480, 768, 1080, 1440, 1920];

const RESIZABLE = /^\/(?:assets|uploads)\/[\w./-]+\.(?:jpe?g|png|webp)$/i;

/**
 * `<img [src]="path | mediaUrl" [attr.srcset]="path | srcset" sizes="…">`
 *
 * Lists the resized copies of a site or uploaded raster image so each screen
 * downloads only the width it needs. Returns null — no srcset, the original is
 * used — for SVGs, external URLs, and under `ng serve` (the Vite dev server
 * does not run src/server.ts, so /img does not exist there).
 */
@Pipe({ name: 'srcset' })
export class SrcsetPipe implements PipeTransform {
  private readonly enabled = !isDevMode();

  transform(path?: string | null): string | null {
    if (!this.enabled || !path || !RESIZABLE.test(path)) return null;
    return IMG_WIDTHS.map((w) => `/img/${w}${path} ${w}w`).join(', ');
  }
}
