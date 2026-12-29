import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The TS2I mark as inline SVG, so its three colours follow the ground it sits on:
 * tone "light" (default) is the true logo for paper; tone "dark" lifts the navy
 * half to near-white for blueprint backgrounds, where #2D3681 would vanish.
 * Path data is traced from the client's PNG (docs/DESIGN-SYSTEM.md, Logo).
 */
@Component({
  selector: 'ui-brand-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './brand-mark.component.html',
  styleUrl: './brand-mark.component.scss',
  host: { '[class.is-dark]': "tone() === 'dark'" },
})
export class BrandMarkComponent {
  readonly tone = input<'light' | 'dark'>('light');
  readonly label = input('TS2I');
}
