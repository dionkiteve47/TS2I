import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { Project } from '../../core/models';
import { categoryLabel } from '../../core/project-categories';
import { T } from '../admin-i18n';

/** Admin → Réalisations: the portfolio list, with reorder / feature / hide / delete. */
@Component({
  selector: 'app-admin-projects',
  imports: [RouterLink, LocalizePipe, MediaUrlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-projects.component.html',
  styleUrl: './admin-projects.component.scss',
})
export class AdminProjectsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly lang = inject(LanguageService);
  readonly t = T;

  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);

  ngOnInit(): void {
    this.api.adminProjects().subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  link(path: string): string {
    return this.lang.link(path);
  }

  category(p: Project) {
    return categoryLabel(p.category);
  }

  move(i: number, dir: number): void {
    const list = [...this.projects()];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    this.projects.set(list);
    this.busy.set(true);
    this.api.reorderProjects(list.map((p) => p.id)).subscribe({
      next: (saved) => {
        this.projects.set(saved);
        this.busy.set(false);
      },
      error: () => this.busy.set(false),
    });
  }

  /** One-click toggles for the two flags editors flip most. */
  toggle(p: Project, key: 'featured' | 'isPublished'): void {
    const value = !p[key];
    this.projects.update((list) => list.map((x) => (x.id === p.id ? { ...x, [key]: value } : x)));
    this.api.updateProject(p.id, { [key]: value }).subscribe({
      error: () => this.projects.update((list) => list.map((x) => (x.id === p.id ? { ...x, [key]: !value } : x))),
    });
  }

  remove(p: Project): void {
    if (!confirm(this.lang.localize(T.projects.confirmDelete))) return;
    this.api.deleteProject(p.id).subscribe(() => this.projects.update((list) => list.filter((x) => x.id !== p.id)));
  }
}
