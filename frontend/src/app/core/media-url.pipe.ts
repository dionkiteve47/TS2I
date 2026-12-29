import { Pipe, PipeTransform } from '@angular/core';

/**
 * Resolves an image path to a usable URL. Everything is same-origin: uploaded
 * media (`/uploads/..`) is served by the SSR server's reverse proxy (see
 * src/server.ts), and frontend assets live under `/assets`. Both — and any
 * absolute URL — are therefore returned as-is, so images work behind any host
 * (localhost in dev, the public Cloudflare tunnel URL in production).
 */
@Pipe({ name: 'mediaUrl', standalone: true })
export class MediaUrlPipe implements PipeTransform {
  transform(path?: string | null): string {
    return path ?? '';
  }
}
