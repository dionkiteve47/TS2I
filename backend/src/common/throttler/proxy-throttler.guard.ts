import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { clientIp } from './client-ip';

/**
 * Global rate-limit guard, keyed on the real visitor IP rather than on the
 * reverse-proxy hop that actually opened the socket. See `client-ip.ts`.
 */
@Injectable()
export class ProxyThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Request): Promise<string> {
    return Promise.resolve(clientIp(req));
  }

  /**
   * Uploaded media is served by this process at /uploads; a single photo-heavy
   * page can pull dozens of files and would otherwise eat the global budget.
   * The health endpoint is exempt so container healthchecks never self-throttle.
   */
  protected shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return Promise.resolve(true);
    const req = context.switchToHttp().getRequest<Request>();
    const path = req.originalUrl ?? req.url ?? '';
    const skip = path.startsWith('/uploads') || path.startsWith('/api/health');
    return Promise.resolve(skip);
  }
}
