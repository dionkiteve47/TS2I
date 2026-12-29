import type { Request } from 'express';

/**
 * The real client IP, as seen through the production proxy chain.
 *
 * In production the request path is:
 *   browser → Caddy (:443) → Angular SSR (frontend:4500) → NestJS (backend:3000)
 *
 * Caddy appends the visitor's IP to `X-Forwarded-For`, then the SSR proxy
 * (`xfwd: true` in `frontend/src/server.ts`) appends its own container IP.
 * The backend therefore sees `"<visitor>, <ssr-container>"` and `req.ip` is the
 * SSR container — identical for every visitor, which would make one shared
 * rate-limit bucket for the whole internet.
 *
 * So: take the FIRST entry of `X-Forwarded-For` (the original client), and fall
 * back to `req.ip` in local dev where there is no proxy at all.
 *
 * Note the trust boundary: `X-Forwarded-For` is client-spoofable when the app is
 * reached directly. In production nothing but Caddy can reach the backend port
 * (`ports: !reset []` in `docker-compose.prod.yml`), and Caddy overwrites the
 * chain it forwards, so the first entry is trustworthy there.
 */
export function clientIp(req: Request): string {
  const header = req.headers['x-forwarded-for'];
  const raw = Array.isArray(header) ? header[0] : header;
  const first = raw?.split(',')[0]?.trim();
  return first || req.ip || req.socket?.remoteAddress || 'unknown';
}
