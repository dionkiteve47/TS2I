import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';

/**
 * Closing call to action. Its one decoration is the logo's own motif — the
 * squares the mark dissolves into — scattered at the trailing edge.
 */
@Component({
  selector: 'app-cta-banner-section',
  imports: [LocalizePipe, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cta-banner-section.component.html',
  styleUrl: './cta-banner-section.component.scss',
})
export class CtaBannerSectionComponent {
  readonly content = input.required<Record<string, any>>();

  /** Diamonds as [x, y, size, tone] in a 360×260 box, echoing the logo's pixels. */
  readonly pixels: [number, number, number, 'c' | 's' | 'w'][] = [
    [40, 120, 26, 'c'], [92, 70, 16, 's'], [108, 150, 20, 'w'], [150, 108, 12, 'c'],
    [170, 190, 30, 's'], [204, 60, 10, 'w'], [226, 140, 18, 'c'], [262, 96, 8, 's'],
    [272, 206, 12, 'c'], [300, 150, 10, 'w'], [318, 64, 6, 'c'], [334, 120, 6, 's'],
  ];
}
