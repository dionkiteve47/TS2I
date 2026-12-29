import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Photo grid; a tap opens the photo full-size in a native <dialog> (swipe between photos on touch). */
@Component({
  selector: 'app-gallery-grid-section',
  imports: [LocalizePipe, MediaUrlPipe, SrcsetPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './gallery-grid-section.component.html',
  styleUrl: './gallery-grid-section.component.scss',
})
export class GalleryGridSectionComponent {
  readonly content = input.required<Record<string, any>>();
  private readonly doc = inject(DOCUMENT);
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  readonly items = computed<any[]>(() => (this.content().items ?? []).filter((i: any) => i.image));
  readonly current = signal(0);
  readonly shown = computed(() => this.items()[this.current()]);
  private touchStart: { x: number; y: number } | null = null;

  readonly t = {
    open: L('Enlarge photo', 'Agrandir la photo', 'تكبير الصورة'),
    close: L('Close', 'Fermer', 'إغلاق'),
    prev: L('Previous photo', 'Photo précédente', 'الصورة السابقة'),
    next: L('Next photo', 'Photo suivante', 'الصورة التالية'),
  };

  open(i: number): void {
    this.current.set(i);
    this.dialog()?.nativeElement.showModal();
  }

  close(): void {
    this.dialog()?.nativeElement.close();
  }

  step(dir: number): void {
    const n = this.items().length;
    this.current.update((i) => (i + dir + n) % n);
  }

  /** Clicking the backdrop (the dialog element itself) closes it. */
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog()?.nativeElement) this.close();
  }

  onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.step(1);
    if (event.key === 'ArrowLeft') this.step(-1);
  }

  onTouchStart(event: TouchEvent): void {
    const t = event.changedTouches[0];
    this.touchStart = { x: t.clientX, y: t.clientY };
  }

  /** A horizontal swipe of 50px or more turns the page; in Arabic the direction mirrors. */
  onTouchEnd(event: TouchEvent): void {
    if (!this.touchStart || this.items().length < 2) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - this.touchStart.x;
    const dy = t.clientY - this.touchStart.y;
    this.touchStart = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const rtl = this.doc.documentElement.dir === 'rtl';
    this.step(dx < 0 !== rtl ? 1 : -1);
  }
}
