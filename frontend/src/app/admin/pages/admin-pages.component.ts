import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString, PageData } from '../../core/models';
import { T } from '../admin-i18n';

@Component({
  selector: 'app-admin-pages',
  standalone: true,
  imports: [RouterLink, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-pages.component.html',
  styleUrl: './admin-pages.component.scss',
})
export class AdminPagesComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly lang = inject(LanguageService);

  readonly pages = signal<PageData[]>([]);
  readonly loading = signal(true);
  readonly t = T;

  /** Points the right way in RTL. */
  arrow(): string {
    return this.lang.isRtl() ? '←' : '→';
  }

  statusLabel(status: string): LocalizedString {
    return status === 'PUBLISHED' ? T.pages.published : T.pages.draft;
  }

  ngOnInit(): void {
    this.api.adminPages().subscribe({
      next: (p) => {
        this.pages.set(p.sort((a, b) => a.order - b.order));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  editLink(id: string): string {
    return this.lang.link(`/admin/pages/${id}`);
  }

  sectionCount(page: any): number {
    return page._count?.sections ?? page.sections?.length ?? 0;
  }
}
