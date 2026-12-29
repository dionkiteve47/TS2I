import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';
import { SettingsService } from './core/settings.service';
import { API_BASE_URL } from './core/tokens';

/**
 * Zoneless (the Angular 21 default): change detection runs on signal writes,
 * template events and input changes — never on a bare field assignment inside
 * a subscribe. Component state therefore lives in signals. See docs/RULES.md.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Relative everywhere: the browser reaches /api through the SSR server's
    // reverse proxy (src/server.ts), so it works behind any host (tunnel, domain);
    // during SSR, core/server-api-backend.ts points /api at the API container.
    // Same URL on both sides = HTTP transfer-cache hits = no re-fetch on hydration.
    { provide: API_BASE_URL, useValue: '' },
    // Settings must be loaded before the first navigation: the empty route
    // redirects to `localization.defaultLanguage`. Failure falls back to French.
    provideAppInitializer(() => inject(SettingsService).load()),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    provideClientHydration(withEventReplay()),
  ],
};
