import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, of } from 'rxjs';
import { QUOTE_HREF } from '../core/anchor-scroll.service';
import { ApiService } from '../core/api.service';
import { LanguageService } from '../core/language.service';
import { PageData } from '../core/models';
import { L } from './admin-i18n';

export interface LinkOption {
  value: string;
  label: string;
}

/**
 * The quote form is a section of the Contact page rather than a page of its
 * own, so it needs an explicit entry — otherwise an editor has no way to point
 * a button at it.
 */
const QUOTE_LABEL = L('Contact — quote form', 'Contact — formulaire de devis', 'اتصل بنا — نموذج طلب عرض السعر');

/**
 * Supplies the link chooser with the site's real destinations, so editors pick
 * one from a list instead of typing a path that may not exist.
 */
@Injectable({ providedIn: 'root' })
export class LinkOptionsService {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);

  private readonly pages = signal<PageData[]>([]);
  private loaded = false;

  /** Rebuilt on language switch, so the chooser speaks the admin's language. */
  readonly options = computed<LinkOption[]>(() => {
    const pages = this.pages();
    const options = pages.map((p) => this.toOption(p));
    if (pages.some((p) => p.slug === 'contact')) {
      options.push({
        value: QUOTE_HREF,
        label: this.lang.localize(QUOTE_LABEL),
      });
    }
    return options;
  });

  load(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.api
      .adminPages()
      .pipe(catchError(() => of([] as PageData[])))
      .subscribe((pages) => this.pages.set(pages));
  }

  /** True when the value points at a known destination (vs a custom/external URL). */
  isKnown(value: string): boolean {
    return this.options().some((o) => o.value === value);
  }

  private toOption(p: PageData): LinkOption {
    const path = p.slug === 'home' ? '/' : `/${p.slug}`;
    const title = this.lang.localize(p.title) || p.slug;
    return { value: path, label: `${title} (${path})` };
  }
}
