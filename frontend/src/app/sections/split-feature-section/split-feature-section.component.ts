import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });
let uid = 0;

/**
 * Text beside a framed photo. Light (paper) or dark (blueprint) ground.
 * Phones show the lead paragraph and fold the rest behind "Read more".
 */
@Component({
  selector: 'app-split-feature-section',
  imports: [LocalizePipe, MediaUrlPipe, SrcsetPipe, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './split-feature-section.component.html',
  styleUrl: './split-feature-section.component.scss',
})
export class SplitFeatureSectionComponent {
  readonly content = input.required<Record<string, any>>();
  private readonly lang = inject(LanguageService);

  readonly dark = computed(() => this.content().tone === 'dark');

  /** `body` is one localized string; blank lines separate paragraphs. */
  readonly paragraphs = computed(() =>
    this.lang
      .localize(this.content().body)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
  );

  readonly rest = computed(() => this.paragraphs().slice(1));

  /** Phones only: the folded paragraphs are open (desktop always shows them). */
  readonly expanded = signal(false);
  readonly id = `split${uid++}`;

  readonly t = {
    more: L('Read more', 'Lire la suite', 'اقرأ المزيد'),
    less: L('Show less', 'Réduire', 'عرض أقل'),
  };

  readonly bullets = computed<any[]>(() =>
    (this.content().bullets ?? []).filter((b: any) => this.lang.localize(b)),
  );
}
