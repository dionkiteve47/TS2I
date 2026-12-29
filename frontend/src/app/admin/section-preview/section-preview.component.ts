import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { Locale, LOCALES, SectionData } from '../../core/models';
import { SectionRendererComponent } from '../../sections/section-renderer.component';
import { T } from '../admin-i18n';
import { PreviewLanguageService } from './preview-language.service';

/** Width the section is laid out at before scaling — a typical desktop. */
const STAGE_WIDTH = 1280;
/**
 * Floor for the auto-fit scale. On a phone the admin column is ~330px, and
 * fitting 1280px into it would shrink the preview to an illegible smudge — so
 * below this we stop shrinking and let the frame scroll horizontally instead.
 */
const MIN_FIT_ZOOM = 0.35;

/**
 * Renders one section with the *real* public components, so the editor sees the
 * actual result of their edits rather than a JSON form. Scaled to fit the admin
 * column and switchable between the three languages (including Arabic RTL).
 */
@Component({
  selector: 'app-section-preview',
  standalone: true,
  imports: [SectionRendererComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-preview.component.html',
  styleUrl: './section-preview.component.scss',
  // Scoped to this subtree: previewing in Arabic must not flip the admin panel.
  providers: [{ provide: LanguageService, useClass: PreviewLanguageService }],
})
export class SectionPreviewComponent {
  private readonly preview = inject(LanguageService);
  /**
   * The provider above replaces LanguageService for this whole subtree, so the
   * preview's *own* chrome would otherwise follow the previewed content's
   * language. Reach past it for the admin's language and resolve the toolbar
   * labels here rather than with `| localize` in the template.
   */
  private readonly adminLang = inject(LanguageService, { skipSelf: true });
  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');

  readonly labels = computed(() => ({
    title: this.adminLang.localize(T.preview.title),
    zoomIn: this.adminLang.localize(T.preview.zoomIn),
    zoomOut: this.adminLang.localize(T.preview.zoomOut),
    fit: this.adminLang.localize(T.preview.fit),
  }));

  readonly type = input.required<string>();
  readonly content = input.required<Record<string, any>>();

  readonly locales = LOCALES;
  readonly locale = signal<Locale>('fr');
  readonly stageWidth = STAGE_WIDTH;

  /** Scale that makes the desktop-width stage fill the admin column. */
  private readonly fitZoom = signal(0.45);
  /** Set when the editor zooms manually; null means "follow the container". */
  private readonly manualZoom = signal<number | null>(null);

  readonly zoom = computed(() => this.manualZoom() ?? this.fitZoom());
  readonly isFitted = computed(() => this.manualZoom() === null);

  /** SectionRenderer takes a list; the id is stable so it isn't torn down per keystroke. */
  readonly sections = computed<SectionData[]>(() => [
    { id: 'preview', type: this.type(), order: 0, isVisible: true, content: this.content() ?? {} },
  ]);

  constructor() {
    this.preview.set('fr');

    // Browser-only: keeps the preview filling its column as the window resizes.
    afterNextRender(() => {
      const el = this.frame()?.nativeElement;
      if (!el) return;
      const measure = () => {
        const width = el.clientWidth;
        if (width > 0) {
          this.fitZoom.set(Math.max(MIN_FIT_ZOOM, +(width / STAGE_WIDTH).toFixed(3)));
        }
      };
      measure();
      new ResizeObserver(measure).observe(el);
    });
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
    this.preview.set(locale);
  }

  zoomIn(): void {
    this.manualZoom.set(Math.min(1, +(this.zoom() + 0.15).toFixed(2)));
  }
  zoomOut(): void {
    this.manualZoom.set(Math.max(0.25, +(this.zoom() - 0.15).toFixed(2)));
  }
  fitToWidth(): void {
    this.manualZoom.set(null);
  }
}
