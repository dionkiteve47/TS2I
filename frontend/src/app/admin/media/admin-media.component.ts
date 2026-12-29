import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { MediaAsset } from '../../core/models';
import { T } from '../admin-i18n';

@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [MediaUrlPipe, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-media.component.html',
  styleUrl: './admin-media.component.scss',
})
export class AdminMediaComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);

  readonly media = signal<MediaAsset[]>([]);
  readonly loading = signal(true);
  readonly uploading = signal(false);
  readonly toast = signal<string | null>(null);
  readonly t = T;

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.listMedia().subscribe({
      next: (m) => {
        this.media.set(m);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.api.uploadMedia(file).subscribe({
      next: () => {
        this.uploading.set(false);
        input.value = '';
        this.load();
        this.notify(T.common.saved);
      },
      error: () => {
        this.uploading.set(false);
        this.notify(T.media.uploadFailed);
      },
    });
  }

  copy(path: string): void {
    void navigator.clipboard?.writeText(path);
    this.notify(T.common.copied);
  }

  remove(asset: MediaAsset): void {
    if (!confirm(this.lang.localize(T.media.confirmDelete))) return;
    this.api.deleteMedia(asset.id).subscribe({
      next: () => {
        this.load();
        this.notify(T.common.deleted);
      },
      error: () => this.notify(T.common.saveFailed),
    });
  }

  private notify(msg: Parameters<LanguageService['localize']>[0]): void {
    this.toast.set(this.lang.localize(msg));
    setTimeout(() => this.toast.set(null), 2400);
  }
}
