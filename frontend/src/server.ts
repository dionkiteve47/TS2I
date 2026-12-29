import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { join } from 'node:path';
import { normalizeLocalization } from './app/core/localization';
import { LOCALES } from './app/core/models';
import { IMG_ROUTE, imageHandler } from './image-resizer';

const browserDistFolder = join(import.meta.dirname, '../browser');

/**
 * Hosts allowed to be server-rendered (SSRF guard). `*.` suffix wildcards are
 * supported, which is how any random Cloudflare quick-tunnel subdomain passes.
 * Set ALLOWED_HOSTS to the production domain(s) when deploying.
 */
const allowedHosts = (process.env['ALLOWED_HOSTS'] ?? 'localhost,127.0.0.1')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

const API_URL = process.env['API_URL'] ?? 'http://localhost:3700';

const app = express();
// Behind a tunnel / reverse proxy: honour X-Forwarded-* so req.protocol is the
// real https scheme in sitemap and robots URLs.
app.set('trust proxy', true);
app.disable('x-powered-by');

const angularApp = new AngularNodeAppEngine({
  allowedHosts,
  // ⚠ Angular 21 silently DEOPTS TO CLIENT-SIDE RENDERING (and answers 200 even
  // for a 404 page) when a request carries ANY X-Forwarded-* header not listed
  // here. Cloudflare's tunnel and Caddy always send X-Forwarded-For/-Proto, so
  // all four standard headers must be trusted. Safe: this server is only
  // reachable through those proxies (ports bind to loopback), and the forwarded
  // host is still checked against `allowedHosts`.
  trustProxyHeaders: ['x-forwarded-for', 'x-forwarded-proto', 'x-forwarded-host', 'x-forwarded-port'],
});

/**
 * Same-origin reverse proxy to the NestJS backend. The browser calls the API
 * and loads uploaded media through THIS server's origin (localhost, the tunnel
 * URL or the real domain), so no CORS config or hardcoded backend host exists.
 * Registered before the static + SSR handlers below.
 */
app.use(
  createProxyMiddleware({
    target: API_URL,
    changeOrigin: true,
    xfwd: true,
    pathFilter: (path) => path.startsWith('/api') || path.startsWith('/uploads'),
  }),
);

/** Absolute site origin, from SITE_URL or the incoming request. */
function siteOrigin(req: express.Request): string {
  return process.env['SITE_URL'] ?? `${req.protocol}://${req.headers.host}`;
}

/** Page slug → URL path ('home' is the language root). */
const slugPath = (slug: string) => (slug === 'home' ? '' : `/${slug}`);

/**
 * Dynamic sitemap: every published page and réalisation, in every language
 * switched on in Admin → Settings → Languages (a switched-off language's URLs
 * redirect, so they must not be listed).
 */
app.get('/sitemap.xml', async (req, res) => {
  try {
    const origin = siteOrigin(req);
    const [pages, projects, settings] = (await Promise.all([
      fetch(`${API_URL}/api/pages`).then((r) => r.json()),
      fetch(`${API_URL}/api/projects`).then((r) => r.json()),
      fetch(`${API_URL}/api/settings`).then((r) => r.json()),
    ])) as [{ slug: string }[], { slug: string }[], { localization?: Record<string, unknown> }];
    const { languages } = normalizeLocalization(settings.localization);

    const paths = [
      ...pages.map((p) => slugPath(p.slug)),
      ...projects.map((p) => `/realisations/${p.slug}`),
    ];
    const urls = paths
      .flatMap((path) =>
        languages.map((locale) => {
          const alternates = languages.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt}" href="${origin}/${alt}${path}"/>`,
          ).join('\n');
          return `  <url>\n    <loc>${origin}/${locale}${path}</loc>\n${alternates}\n  </url>`;
        }),
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
      );
  } catch {
    res.status(503).type('text/plain').send('sitemap unavailable');
  }
});

app.get('/robots.txt', (req, res) => {
  const origin = siteOrigin(req);
  // Every language, switched off or not: the admin answers under all three.
  const disallow = LOCALES.map((l) => `Disallow: /${l}/admin`).join('\n');
  res.type('text/plain').send(`User-agent: *\nAllow: /\n${disallow}\n\nSitemap: ${origin}/sitemap.xml\n`);
});

/** Resized copies of site and uploaded images for <img srcset> (see image-resizer.ts). */
app.get(IMG_ROUTE, imageHandler({ browserDistFolder, apiUrl: API_URL }));

/** Static files from /browser (fingerprinted bundles get a long cache). */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/** Everything else is rendered by Angular. */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4700;
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`TS2I site listening on http://localhost:${port}`);
  });
}

/** Request handler used by the Angular CLI (dev-server and build). */
export const reqHandler = createNodeRequestHandler(app);
