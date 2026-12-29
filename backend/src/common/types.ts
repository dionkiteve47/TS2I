export type Locale = 'en' | 'fr' | 'ar';

export const LOCALES: Locale[] = ['en', 'fr', 'ar'];
export const DEFAULT_LOCALE: Locale = 'en';

/** Human-facing text stored per language. See docs/CONTENT-MODEL.md. */
export type LocalizedString = Partial<Record<Locale, string>>;

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  name: string;
}
