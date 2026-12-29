import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { Locale } from '../../core/models';

const LABELS: Record<Locale, string> = { fr: 'FR', en: 'EN', ar: 'ع' };

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './language-switcher.component.html',
  styleUrl: './language-switcher.component.scss',
})
export class LanguageSwitcherComponent {
  readonly lang = inject(LanguageService);
  readonly labels = LABELS;

  /** Full-width segmented control with big tap targets — for the mobile drawer. */
  readonly block = input(false);

  switchTo(locale: Locale): void {
    this.lang.switchTo(locale);
  }
}
