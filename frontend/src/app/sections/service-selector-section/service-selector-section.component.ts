import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

let uid = 0;

/**
 * The trades, one at a time. DOM order is button, panel, button, panel… so on a
 * phone it is a natural accordion; from 1024px CSS grid lifts every panel into
 * a shared right-hand column and the buttons become a selector list.
 * Disclosure pattern (aria-expanded/aria-controls) — valid in both layouts.
 */
@Component({
  selector: 'app-service-selector-section',
  imports: [LocalizePipe, MediaUrlPipe, SrcsetPipe, ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service-selector-section.component.html',
  styleUrl: './service-selector-section.component.scss',
})
export class ServiceSelectorSectionComponent {
  readonly content = input.required<Record<string, any>>();
  readonly active = signal(0);
  readonly id = `svc${uid++}`;

  readonly items = computed<any[]>(() => this.content().items ?? []);
  /**
   * Panels span every selector row plus one trailing 1fr track; that extra track
   * absorbs the panel's height so the selector rows stay stacked at the top.
   */
  readonly panelRows = computed(() => `1 / span ${this.items().length + 1}`);
  readonly gridRows = computed(() => `repeat(${this.items().length}, auto) 1fr`);

  select(i: number): void {
    this.active.set(i);
  }
}
