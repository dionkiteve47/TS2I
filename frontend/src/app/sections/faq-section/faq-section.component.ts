import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';

/** Questions in native <details>: keyboard and screen-reader friendly for free. */
@Component({
  selector: 'app-faq-section',
  imports: [LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faq-section.component.html',
  styleUrl: './faq-section.component.scss',
})
export class FaqSectionComponent {
  readonly content = input.required<Record<string, any>>();
}
