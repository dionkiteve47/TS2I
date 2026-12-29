import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';
import { ProjectDetail } from '../../core/models';
import { categoryLabel } from '../../core/project-categories';
import { SeoService } from '../../core/seo.service';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { NotFoundComponent } from '../not-found/not-found.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

type State = { status: 'loading' } | { status: 'ok'; project: ProjectDetail } | { status: 'missing' };

/** A réalisation's case study: /:lang/realisations/:slug. */
@Component({
  selector: 'app-project-detail',
  imports: [RouterLink, LocalizePipe, MediaUrlPipe, SrcsetPipe, ButtonComponent, IconComponent, NotFoundComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss',
})
export class ProjectDetailComponent {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);
  readonly lang = inject(LanguageService);

  /** Bound from the :slug route parameter (withComponentInputBinding). */
  readonly slug = input.required<string>();

  readonly state = toSignal(
    toObservable(this.slug).pipe(
      switchMap((slug) =>
        this.api.getProject(slug).pipe(
          map((project): State => ({ status: 'ok', project })),
          catchError(() => of<State>({ status: 'missing' })),
          startWith<State>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as State },
  );

  readonly project = computed(() => {
    const s = this.state();
    return s.status === 'ok' ? s.project : null;
  });

  readonly category = computed(() => categoryLabel(this.project()?.category ?? ''));
  readonly gallery = computed(() => (this.project()?.gallery ?? []).filter((g) => g.image));

  readonly t = {
    home: L('Home', 'Accueil', 'الرئيسية'),
    projects: L('Projects', 'Réalisations', 'إنجازاتنا'),
    crumbs: L('Breadcrumb', "Fil d'Ariane", 'مسار التنقل'),
    need: L('The need', 'Le besoin', 'الحاجة'),
    solution: L('Our solution', 'Notre solution', 'حلّنا'),
    sheet: L('Technical sheet', 'Fiche technique', 'البطاقة التقنية'),
    trade: L('Trade', 'Métier', 'المهنة'),
    sector: L('Sector', 'Secteur', 'القطاع'),
    client: L('Client', 'Client', 'العميل'),
    year: L('Year', 'Année', 'السنة'),
    similar: L('A similar project?', 'Un projet similaire ?', 'مشروع مماثل؟'),
    quote: L('Request a quote', 'Demander un devis', 'اطلب عرض سعر'),
    photos: L('Photos', 'Photos', 'صور'),
    next: L('Next project', 'Réalisation suivante', 'الإنجاز التالي'),
  };

  constructor() {
    effect(() => {
      const p = this.project();
      this.lang.current();
      if (!p) return;
      this.seo.set(
        `${this.lang.localize(p.title)} | TS2I`,
        this.lang.localize(p.summary),
        p.coverImage || undefined,
      );
    });
  }

  nextCategory(c: string) {
    return categoryLabel(c);
  }
}
