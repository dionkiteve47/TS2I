import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { T } from '../admin-i18n';
import { AssetItem, AssetLibraryService } from '../asset-library.service';

/**
 * Media field control: shows a thumbnail of the current value and opens a modal
 * to pick from the site's photos, pick from previous uploads, or upload a new
 * file. Editors never type a path — the raw value stays visible but read-only.
 *
 * In `video` mode it lists uploaded videos and additionally accepts a
 * YouTube/Vimeo link, which the gallery section embeds.
 */
@Component({
  selector: 'app-image-picker',
  standalone: true,
  imports: [MediaUrlPipe, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './image-picker.component.html',
  styleUrl: './image-picker.component.scss',
})
export class ImagePickerComponent {
  private readonly library = inject(AssetLibraryService);
  private readonly lang = inject(LanguageService);
  readonly t = T;

  readonly value = input<string>('');
  readonly kind = input<'image' | 'video'>('image');
  readonly valueChange = output<string>();

  readonly open = signal(false);
  readonly tab = signal<'photos' | 'uploads'>('photos');
  readonly query = signal('');
  readonly uploading = signal(false);
  readonly error = signal<string | null>(null);
  readonly externalUrl = signal('');

  readonly isVideo = computed(() => this.kind() === 'video');
  readonly accept = computed(() => (this.isVideo() ? 'video/*' : 'image/*'));

  /** An external video link rather than an uploaded file. */
  readonly isExternal = computed(() => /^https?:\/\//i.test(this.value() ?? ''));

  readonly photos = computed(() => this.filter(this.library.shipped()));
  readonly uploads = computed(() =>
    this.filter(this.isVideo() ? this.library.videos() : this.library.uploads()),
  );

  readonly items = computed(() =>
    this.isVideo() || this.tab() === 'uploads' ? this.uploads() : this.photos(),
  );

  private filter(items: AssetItem[]): AssetItem[] {
    const q = this.query().trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.folder.toLowerCase().includes(q),
    );
  }

  openPicker(): void {
    this.library.load();
    this.error.set(null);
    this.query.set('');
    this.externalUrl.set(this.isExternal() ? this.value() : '');
    if (this.isVideo()) this.tab.set('uploads');
    this.open.set(true);
  }

  closePicker(): void {
    this.open.set(false);
  }

  choose(item: AssetItem): void {
    this.valueChange.emit(item.path);
    this.open.set(false);
  }

  /** Accepts a YouTube/Vimeo (or any https) link for video fields. */
  useExternal(): void {
    const url = this.externalUrl().trim();
    if (!/^https?:\/\//i.test(url)) {
      this.error.set(this.lang.localize(T.imagePicker.badLink));
      return;
    }
    this.valueChange.emit(url);
    this.open.set(false);
  }

  clear(): void {
    this.valueChange.emit('');
  }

  onFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.error.set(null);
    this.library.upload(file).subscribe({
      next: (item) => {
        this.uploading.set(false);
        input.value = '';
        this.valueChange.emit(item.path);
        this.open.set(false);
      },
      error: () => {
        this.uploading.set(false);
        input.value = '';
        this.error.set(this.lang.localize(T.imagePicker.uploadFailed));
      },
    });
  }
}
