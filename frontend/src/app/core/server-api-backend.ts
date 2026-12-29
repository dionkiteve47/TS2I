import { FetchBackend, HttpBackend, HttpEvent, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

/**
 * SERVER ONLY. Lets SSR use the same relative `/api/...` URLs as the browser.
 *
 * Why: the HTTP transfer cache keys each response by its request URL. If SSR
 * fetched `http://backend:3700/api/pages/home` while the browser asks for
 * `/api/pages/home`, the keys never match — the browser re-fetches every page
 * after hydration and the SSR'd content flashes to a spinner.
 *
 * So components always request relative URLs; this backend (the innermost
 * layer, after the transfer cache has keyed the request) points them at the
 * API container. It also catches URLs another interceptor already made
 * absolute against the public host (tunnel / domain), which would otherwise
 * send SSR traffic out through the internet and back.
 */
@Injectable()
export class ServerApiBackend implements HttpBackend {
  private readonly fetch = inject(FetchBackend);
  private readonly apiOrigin = (process.env['API_URL'] ?? 'http://localhost:3700').replace(/\/+$/, '');

  handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    return this.fetch.handle(req.clone({ url: this.rewrite(req.url) }));
  }

  private rewrite(url: string): string {
    if (url.startsWith('/')) return this.apiOrigin + url;
    try {
      const u = new URL(url);
      if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/uploads/')) {
        return this.apiOrigin + u.pathname + u.search;
      }
    } catch {
      /* not a URL we own — leave it */
    }
    return url;
  }
}
