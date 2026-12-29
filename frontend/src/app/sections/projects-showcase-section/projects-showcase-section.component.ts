import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { PROJECT_CATEGORIES, Project, ProjectCategory } from '../../core/models';
import { CATEGORY_LABELS } from '../../core/project-categories';
import { ProjectCardComponent } from '../../shared/project-card/project-card.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/**
 * Lists réalisations from the Projects collection (not from section content):
 * editors add projects once, in Admin → Réalisations, and every showcase picks
 * them up. Two layouts: "feature" (home teaser: one large + a column) and
 * "grid" (the réalisations page, with category filters).
 */
@Component({
  selector: 'app-projects-showcase-section',
  imports: [LocalizePipe, ProjectCardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects-showcase-section.component.html',
  styleUrl: './projects-showcase-section.component.scss',
})
export class ProjectsShowcaseSectionComponent {
  private readonly api = inject(ApiService);
  readonly content = input.required<Record<string, any>>();

  private readonly query = computed(
    () => ({
      category: (this.content().trade as string) || '',
      featured: !!this.content().featuredOnly,
      limit: Number(this.content().limit) || 0,
    }),
    { equal: (a, b) => a.category === b.category && a.featured === b.featured && a.limit === b.limit },
  );

  /** null while loading; [] when the API is down — the section then hides. */
  readonly projects = toSignal(
    toObservable(this.query).pipe(
      switchMap((q) => this.api.getProjects(q).pipe(catchError(() => of([] as Project[])))),
    ),
    { initialValue: null },
  );

  readonly filter = signal<ProjectCategory | 'all'>('all');
  readonly withFilters = computed(() => !!this.content().showFilters);

  /** Only offer filter tabs for trades that actually have projects. */
  readonly tabs = computed(() => {
    const present = new Set((this.projects() ?? []).map((p) => p.category));
    return PROJECT_CATEGORIES.filter((c) => present.has(c)).map((c) => ({ value: c, label: CATEGORY_LABELS[c].many }));
  });

  readonly visible = computed(() => {
    const all = this.projects() ?? [];
    const f = this.filter();
    return f === 'all' ? all : all.filter((p) => p.category === f);
  });

  /** The home teaser leads with one large card; the full list is a plain grid. */
  readonly feature = computed(() => !this.withFilters() && this.visible().length >= 3);

  readonly allLabel = L('All', 'Tout', 'الكل');
  readonly filterLabel = L('Filter by trade', 'Filtrer par métier', 'التصفية حسب المهنة');
  readonly empty = L(
    'No project in this category yet.',
    'Pas encore de réalisation dans cette catégorie.',
    'لا توجد إنجازات في هذه الفئة بعد.',
  );
}
