import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/**
 * Laser materials as a drawing's bill of materials (nomenclature): item number,
 * a sample of the material rendered in CSS, then what we do with it.
 */
@Component({
  selector: 'app-materials-table-section',
  imports: [LocalizePipe, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './materials-table-section.component.html',
  styleUrl: './materials-table-section.component.scss',
})
export class MaterialsTableSectionComponent {
  readonly content = input.required<Record<string, any>>();

  readonly cols = {
    item: L('Item', 'Rep.', 'رقم'),
    material: L('Material', 'Matière', 'المادة'),
    cut: L('Cutting', 'Découpe', 'القصّ'),
    engrave: L('Engraving', 'Gravure', 'النقش'),
    uses: L('Typical uses', 'Applications', 'الاستخدامات'),
  };

  pad(i: number): string {
    return String(i + 1).padStart(2, '0');
  }
}
