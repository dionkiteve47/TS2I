import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/** Icon + title + text, as ruled rows in two columns — not a deck of cards. */
@Component({
  selector: 'app-feature-grid-section',
  imports: [LocalizePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './feature-grid-section.component.html',
  styleUrl: './feature-grid-section.component.scss',
})
export class FeatureGridSectionComponent {
  readonly content = input.required<Record<string, any>>();
}
