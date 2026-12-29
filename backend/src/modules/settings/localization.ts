import { BadRequestException } from '@nestjs/common';
import { Locale, LOCALES } from '../../common/types';

/**
 * Checks a `localization` setting before it is stored: `languages` (the ones
 * switched on for visitors) must hold at least one known language, and
 * `defaultLanguage` must be one of them — the site redirects every unprefixed
 * URL to it. Duplicates and unknown codes are dropped; other keys round-trip.
 * The frontend reads stored values with the same rules (core/localization.ts).
 */
export function validateLocalization(
  value: Record<string, unknown>,
): Record<string, unknown> {
  const stored: unknown[] = Array.isArray(value.languages)
    ? value.languages
    : [];
  // Keep the editor's order; only the set of codes is normalized.
  const languages = [...new Set(stored)].filter((l): l is Locale =>
    LOCALES.includes(l as Locale),
  );
  if (languages.length === 0) {
    throw new BadRequestException('At least one language must stay enabled.');
  }
  const defaultLanguage = value.defaultLanguage as Locale;
  if (!languages.includes(defaultLanguage)) {
    throw new BadRequestException(
      'The default language must be one of the enabled languages.',
    );
  }
  return { ...value, languages, defaultLanguage };
}
