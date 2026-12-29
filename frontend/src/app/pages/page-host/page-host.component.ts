import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { PageData } from '../../core/models';
import { SeoService } from '../../core/seo.service';
import { SectionRendererComponent } from '../../sections/section-renderer.component';
import { NotFoundComponent } from '../not-found/not-found.component';

/** Renders any CMS page by slug (route data) — every public page except case studies. */
@Component({
  selector: 'app-page-host',
  imports: [SectionRendererComponent, NotFoundComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-host.component.html',
})
export class PageHostComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);
  readonly lang = inject(LanguageService);

  readonly page = signal<PageData | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => this.fetch(data['slug']));

    // Keep meta tags in sync with the active page and language.
    effect(() => {
      const p = this.page();
      this.lang.current();
      if (p) this.seo.updateFromPage(p);
    });
  }

  private fetch(slug: string): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.api.getPage(slug).subscribe({
      next: (p) => {
        this.page.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.page.set(null);
        this.loading.set(false);
        this.notFound.set(true);
      },
    });
  }
}
