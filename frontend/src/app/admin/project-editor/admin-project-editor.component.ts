import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString, Project } from '../../core/models';
import { ProjectCardComponent } from '../../shared/project-card/project-card.component';
import { T } from '../admin-i18n';
import { FieldEditorComponent } from '../field-editor/field-editor.component';

const LS = (): LocalizedString => ({ fr: '', en: '', ar: '' });

/** The editable part of a project, in the order the form shows it. */
type Draft = Pick<
  Project,
  | 'title' | 'category' | 'summary' | 'coverImage' | 'sector' | 'client' | 'year'
  | 'challenge' | 'solution' | 'specs' | 'gallery' | 'featured' | 'isPublished'
>;

const blank = (): Draft => ({
  title: LS(),
  category: 'machine',
  summary: LS(),
  coverImage: '',
  sector: LS(),
  client: '',
  year: new Date().getFullYear(),
  challenge: LS(),
  solution: LS(),
  specs: [{ label: LS(), value: LS() }],
  gallery: [{ image: '', caption: LS() }],
  featured: false,
  isPublished: true,
});

/** Lowercase ASCII words joined by hyphens, from the French title. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

/**
 * Create / edit one réalisation. The form is the generic FieldEditor walking the
 * draft object, so every control (image picker, trade dropdown, localized
 * fields, spec rows) comes from field-schema.ts by key name.
 */
@Component({
  selector: 'app-admin-project-editor',
  imports: [RouterLink, LocalizePipe, FieldEditorComponent, ProjectCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-project-editor.component.html',
  styleUrl: './admin-project-editor.component.scss',
})
export class AdminProjectEditorComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  readonly lang = inject(LanguageService);
  readonly t = T;

  /** Route param: a project id, or "new". */
  readonly id = input.required<string>();
  readonly isNew = computed(() => this.id() === 'new');

  readonly draft = signal<Draft | null>(null);
  readonly slug = signal('');
  readonly saving = signal(false);
  readonly message = signal<{ text: LocalizedString; error: boolean } | null>(null);
  readonly dirty = signal(false);

  /** The public card, rendered from the draft — the editor sees the real result. */
  readonly preview = computed<Project | null>(() => {
    const d = this.draft();
    if (!d) return null;
    return { ...d, id: 'preview', slug: this.slug() || 'preview', order: 0 } as Project;
  });

  ngOnInit(): void {
    if (this.isNew()) {
      this.draft.set(blank());
      return;
    }
    this.api.adminProject(this.id()).subscribe({
      next: (p) => {
        this.slug.set(p.slug);
        this.draft.set({
          title: p.title,
          category: p.category,
          summary: p.summary,
          coverImage: p.coverImage,
          sector: p.sector,
          client: p.client,
          // The field editor needs a number to render a number input; 0 = no year.
          year: p.year ?? 0,
          challenge: p.challenge,
          solution: p.solution,
          specs: p.specs?.length ? p.specs : [{ label: LS(), value: LS() }],
          gallery: p.gallery?.length ? p.gallery : [{ image: '', caption: LS() }],
          featured: p.featured,
          isPublished: p.isPublished,
        });
      },
      error: () => this.router.navigateByUrl(this.lang.link('/admin/projects')),
    });
  }

  link(path: string): string {
    return this.lang.link(path);
  }

  onChange(value: Draft): void {
    this.draft.set(value);
    this.dirty.set(true);
    this.message.set(null);
  }

  save(): void {
    const d = this.draft();
    if (!d) return;
    const frTitle = (d.title?.fr ?? '').trim();
    if (!frTitle) {
      this.message.set({ text: T.projects.titleRequired, error: true });
      return;
    }
    const payload: Partial<Project> = {
      ...d,
      year: d.year ? Number(d.year) : null,
      // Empty rows are what the "add" button leaves behind; don't publish them.
      specs: d.specs.filter((s) => this.lang.localize(s.label) || this.lang.localize(s.value)),
      gallery: d.gallery.filter((g) => g.image),
    };
    this.saving.set(true);

    const request = this.isNew()
      ? this.api.createProject({ ...payload, slug: slugify(frTitle) })
      : this.api.updateProject(this.id(), payload);

    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.dirty.set(false);
        this.message.set({ text: T.common.saved, error: false });
        if (this.isNew()) {
          void this.router.navigateByUrl(this.lang.link(`/admin/projects/${saved.id}`));
        }
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.message.set({ text: err.status === 409 ? T.projects.slugTaken : T.common.saveFailed, error: true });
      },
    });
  }

  remove(): void {
    if (this.isNew() || !confirm(this.lang.localize(T.projects.confirmDelete))) return;
    this.api.deleteProject(this.id()).subscribe(() => this.router.navigateByUrl(this.lang.link('/admin/projects')));
  }
}
