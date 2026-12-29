import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Public pages are server-rendered on every request (content is CMS data, so
 * prerendering would go stale). The admin is client-only: it needs the token in
 * localStorage and has no SEO value.
 */
export const serverRoutes: ServerRoute[] = [
  { path: ':lang/admin', renderMode: RenderMode.Client },
  { path: ':lang/admin/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
