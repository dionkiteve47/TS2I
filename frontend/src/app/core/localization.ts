import { Locale, LOCALES } from './models';

/**
 * Framework-free on purpose: imported by the Angular app (SettingsService, the
 * admin editor) and by the Express server (sitemap), so all three read a
 * stored `localization` setting the same way.
 */
export interface Localization {
  languages: Locale[];
  defaultLanguage: Locale;
}

/**
 * The `localization` setting made safe to use. `languages` — the languages
 * switched on for visitors — comes back in display order and is never empty
 * (all three when the stored list is missing or junk), and `defaultLanguage` is
 * always one of them. The backend enforces the same rules on save.
 */
export function normalizeLocalization(value?: Partial<Record<keyof Localization, unknown>> | null): Localization {
  const stored = Array.isArray(value?.languages) ? value.languages : [];
  const enabled = LOCALES.filter((l) => stored.includes(l));
  const languages = enabled.length ? enabled : [...LOCALES];
  const wanted = value?.defaultLanguage as Locale;
  return { languages, defaultLanguage: languages.includes(wanted) ? wanted : languages[0] };
}
