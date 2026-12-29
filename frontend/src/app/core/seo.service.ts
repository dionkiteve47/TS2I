import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { LanguageService } from './language.service';
import { PageData } from './models';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly lang = inject(LanguageService);

  updateFromPage(page: PageData): void {
    const t =
      this.lang.localize(page.seo?.title) ||
      this.lang.localize(page.title) ||
      'TS2I';
    const d = this.lang.localize(page.seo?.description);
    this.set(t, d, page.seo?.ogImage);
  }

  set(title: string, description = '', ogImage?: string): void {
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    if (ogImage) {
      this.meta.updateTag({ property: 'og:image', content: ogImage });
    }
    this.doc.documentElement.setAttribute('lang', this.lang.current());
  }
}
