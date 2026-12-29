import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { LanguageService } from './language.service';
import { Locale, LOCALES } from './models';
import { SettingsService } from './settings.service';

/** `/fr/admin`, `/ar/admin/pages?x` … — the editors' interface, under any :lang. */
const isAdminUrl = (url: string) => /^\/[^/?#]+\/admin(?:[/?#]|$)/.test(url);

/** Validates the :lang route segment and sets the active locale. */
export const langGuard: CanActivateFn = (route, state) => {
  const lang = inject(LanguageService);
  const settings = inject(SettingsService);
  const router = inject(Router);
  const value = route.paramMap.get('lang') as Locale | null;
  if (!value || !LOCALES.includes(value)) {
    // Not a language segment — send them to the site's default language.
    return router.parseUrl(`/${settings.defaultLanguage()}`);
  }
  // A language switched off in the admin: the same page in the default
  // language, so old links and search results still land somewhere. The admin
  // itself stays usable in all three — it is the editors' interface, not the site.
  if (!settings.languages().includes(value) && !isAdminUrl(state.url)) {
    return router.parseUrl(`/${settings.defaultLanguage()}${state.url.slice(value.length + 1)}`);
  }
  lang.set(value);
  return true;
};

/** Protects admin routes; redirects to the admin login when unauthenticated. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const lang = inject(LanguageService);
  if (auth.isAuthenticated()) return true;
  return router.parseUrl(`/${lang.current()}/admin/login`);
};
