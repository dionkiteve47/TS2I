import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, of, tap } from 'rxjs';
import { ApiService } from './api.service';
import { normalizeLocalization } from './localization';
import { Locale, SiteSettings } from './models';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly api = inject(ApiService);
  readonly settings = signal<SiteSettings | null>(null);

  private readonly localization = computed(() => normalizeLocalization(this.settings()?.localization));

  /**
   * Languages visitors can use — the ones switched on in Admin → Settings →
   * Languages. All three while settings load or if the stored value is junk.
   */
  readonly languages = computed<Locale[]>(() => this.localization().languages);

  /**
   * Locale a visitor gets when they open the site without picking one — the
   * `localization.defaultLanguage` setting, chosen by an editor in the admin.
   * Always an enabled language; French while settings load.
   */
  readonly defaultLanguage = computed<Locale>(() => this.localization().defaultLanguage);

  /** Load global settings once; cached via the HTTP transfer cache during SSR. */
  load(): Observable<SiteSettings | null> {
    if (this.settings()) return of(this.settings());
    return this.api.getSettings().pipe(
      tap((s) => this.settings.set(s)),
      // Never hold up bootstrap on a settings outage: the site falls back to
      // English defaults and AppComponent retries the load.
      catchError(() => of(null)),
    );
  }

  /**
   * Reflect a setting the admin just saved, so this tab's site chrome, routes
   * and language guard follow it without a reload.
   */
  patch(key: string, value: unknown): void {
    this.settings.update((s) => ({ ...(s ?? {}), [key]: value }) as SiteSettings);
  }
}
