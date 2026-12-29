import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString, Submission } from '../../core/models';
import { SUBMISSION_FIELD_LABELS, T } from '../admin-i18n';

type Filter = 'all' | 'contact' | 'quote';

@Component({
  selector: 'app-admin-submissions',
  standalone: true,
  imports: [DatePipe, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-submissions.component.html',
  styleUrl: './admin-submissions.component.scss',
})
export class AdminSubmissionsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);

  readonly all = signal<Submission[]>([]);
  readonly loading = signal(true);
  readonly filter = signal<Filter>('all');
  readonly expanded = signal<string | null>(null);
  readonly toast = signal<string | null>(null);
  readonly t = T;

  readonly filters: { value: Filter; label: LocalizedString }[] = [
    { value: 'all', label: T.submissions.all },
    { value: 'contact', label: T.submissions.contact },
    { value: 'quote', label: T.submissions.quote },
  ];

  readonly list = computed(() => {
    const f = this.filter();
    const items = this.all();
    return f === 'all' ? items : items.filter((s) => s.kind === f);
  });
  readonly unread = computed(() => this.all().filter((s) => s.status === 'NEW').length);

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.listSubmissions().subscribe({
      next: (s) => {
        this.all.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Form fields, labelled in the admin's language; unknown keys show as-is. */
  fields(s: Submission): { key: string; label: LocalizedString | string; value: string }[] {
    return Object.entries(s.data ?? {}).map(([key, value]) => ({
      key,
      label: SUBMISSION_FIELD_LABELS[key] ?? key,
      value: String(value ?? ''),
    }));
  }

  kindLabel(kind: string): LocalizedString | string {
    return kind === 'quote'
      ? T.submissions.quote
      : kind === 'contact'
        ? T.submissions.contact
        : kind;
  }

  statusLabel(status: string): LocalizedString | string {
    switch (status) {
      case 'NEW':
        return T.submissions.statusNew;
      case 'READ':
        return T.submissions.statusRead;
      case 'ARCHIVED':
        return T.submissions.statusArchived;
      default:
        return status;
    }
  }

  toggle(s: Submission): void {
    this.expanded.set(this.expanded() === s.id ? null : s.id);
    if (s.status === 'NEW') this.setStatus(s, 'READ');
  }

  setStatus(s: Submission, status: string): void {
    this.api.updateSubmission(s.id, status).subscribe({
      next: () => {
        s.status = status;
        this.all.set([...this.all()]);
      },
    });
  }

  remove(s: Submission): void {
    if (!confirm(this.lang.localize(T.submissions.confirmDelete))) return;
    this.api.deleteSubmission(s.id).subscribe({
      next: () => {
        this.all.set(this.all().filter((x) => x.id !== s.id));
        this.toast.set(this.lang.localize(T.common.deleted));
        setTimeout(() => this.toast.set(null), 2400);
      },
    });
  }
}
