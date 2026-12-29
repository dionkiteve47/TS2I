import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Locale, LOCALES, LocalizedString } from './models';
import { SettingsService } from './settings.service';

/**
 * French typography: a narrow no-break space before ? ! : ; » and after «.
 * Editors type a plain space; without this a phone wraps "acceptez-vous ?"
 * with the "?" alone on the next line.
 */
export function frenchSpacing(text: string): string {
  return text.replace(/[  ]([?!:;»])/g, ' $1').replace(/« /g, '« ');
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly settings = inject(SettingsService);

  readonly current = signal<Locale>('fr');
  /** Languages offered to visitors — the ones switched on in the admin. */
  readonly available = this.settings.languages;
  /** False when a single language is on: the site then shows no language switcher. */
  readonly multilingual = computed(() => this.available().length > 1);
  readonly dir = computed<'rtl' | 'ltr'>(() =>
    this.current() === 'ar' ? 'rtl' : 'ltr',
  );

  /** Set the active locale and reflect it on the <html> element (SSR-safe). */
  set(locale: Locale): void {
    if (this.current() !== locale) {
      this.current.set(locale);
    }
    const html = this.doc.documentElement;
    html.setAttribute('lang', locale);
    html.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
  }

  /** Resolve a LocalizedString to the current locale, with graceful fallback. */
  localize(value?: LocalizedString | string | null): string {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    const l = this.current();
    const text = value[l] || value.fr || value.en || value.ar || '';
    return l === 'fr' ? frenchSpacing(text) : text;
  }

  /** Build a router link prefixed with the current locale, e.g. /en/about. */
  link(path = '/'): string {
    const clean = !path || path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
    return `/${this.current()}${clean}`;
  }

  /**
   * Swap the `:lang` segment of the current URL and navigate there, keeping any
   * query string and fragment. Shared by the public header switcher and the
   * admin topbar one, so both the site and the CMS change language the same way.
   */
  switchTo(locale: Locale): void {
    if (locale === this.current() || !LOCALES.includes(locale)) return;

    const url = this.router.url;
    const marks = [url.indexOf('?'), url.indexOf('#')].filter((i) => i >= 0);
    const cut = marks.length ? Math.min(...marks) : url.length;
    const parts = url.slice(0, cut).split('/').filter(Boolean);

    if (parts.length === 0) parts.push(locale);
    else parts[0] = locale;

    this.set(locale);
    void this.router.navigateByUrl(`/${parts.join('/')}${url.slice(cut)}`);
  }

  isRtl(): boolean {
    return this.current() === 'ar';
  }
}
