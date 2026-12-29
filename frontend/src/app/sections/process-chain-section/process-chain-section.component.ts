import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';

/**
 * The project path drawn as a chain of dimensions (chaîne de cotes): each step
 * is one dimension between extension lines. Numbered because it IS a sequence.
 */
@Component({
  selector: 'app-process-chain-section',
  imports: [LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './process-chain-section.component.html',
  styleUrl: './process-chain-section.component.scss',
})
export class ProcessChainSectionComponent {
  readonly content = input.required<Record<string, any>>();

  pad(i: number): string {
    return String(i + 1).padStart(2, '0');
  }
}
