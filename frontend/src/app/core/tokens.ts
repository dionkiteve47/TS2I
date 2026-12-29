import { InjectionToken } from '@angular/core';

/**
 * Base URL of the NestJS API (without the /api suffix). Override in production
 * by providing a different value in app.config.ts.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:3000',
});
