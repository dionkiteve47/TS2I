import type { Request } from 'express';
import { clientIp } from './client-ip';

const req = (headers: Record<string, unknown>, ip?: string): Request =>
  ({ headers, ip, socket: {} }) as unknown as Request;

describe('clientIp', () => {
  it('takes the original client from a proxy chain, not the last hop', () => {
    // What the backend actually sees in production:
    //   Caddy appends the visitor, the SSR proxy appends its own container IP.
    expect(
      clientIp(
        req({ 'x-forwarded-for': '203.0.113.7, 172.18.0.4' }, '172.18.0.4'),
      ),
    ).toBe('203.0.113.7');
  });

  it('handles a single-hop chain', () => {
    expect(clientIp(req({ 'x-forwarded-for': '203.0.113.7' }))).toBe(
      '203.0.113.7',
    );
  });

  it('falls back to req.ip in local dev where there is no proxy', () => {
    expect(clientIp(req({}, '127.0.0.1'))).toBe('127.0.0.1');
  });

  it('ignores a blank header rather than returning an empty bucket key', () => {
    expect(clientIp(req({ 'x-forwarded-for': '   ' }, '127.0.0.1'))).toBe(
      '127.0.0.1',
    );
  });

  it('gives two different visitors two different buckets', () => {
    const a = clientIp(req({ 'x-forwarded-for': '203.0.113.7, 172.18.0.4' }));
    const b = clientIp(req({ 'x-forwarded-for': '198.51.100.2, 172.18.0.4' }));
    expect(a).not.toBe(b);
  });
});
