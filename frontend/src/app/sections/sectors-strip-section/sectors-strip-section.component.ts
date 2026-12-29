import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/** Industries served: pictograms in ruled cells, like the zones of a drawing sheet. */
@Component({
  selector: 'app-sectors-strip-section',
  imports: [LocalizePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sectors-strip-section.component.html',
  styleUrl: './sectors-strip-section.component.scss',
})
export class SectorsStripSectionComponent {
  readonly content = input.required<Record<string, any>>();
}
