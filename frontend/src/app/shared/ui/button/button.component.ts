import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnchorScrollService, parseAnchorHref } from '../../../core/anchor-scroll.service';
import { LanguageService } from '../../../core/language.service';
import { IconComponent } from '../icon/icon.component';

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'outline-light';
type Size = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [RouterLink, IconComponent, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  private readonly lang = inject(LanguageService);
  private readonly anchors = inject(AnchorScrollService);

  readonly variant = input<Variant>('primary');
  readonly size = input<Size>('md');
  readonly href = input<string | null>(null);
  readonly type = input<'button' | 'submit'>('button');
  readonly icon = input<string | null>(null);
  readonly block = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  readonly kind = computed<'external' | 'anchor' | 'internal' | 'button'>(() => {
    const h = this.href();
    if (!h) return 'button';
    if (/^https?:\/\//.test(h) || h.startsWith('mailto:') || h.startsWith('tel:')) return 'external';
    // Anything carrying a fragment — `#preinscription` on this page, or
    // `/admissions#preinscription` from another one.
    if (h.includes('#')) return 'anchor';
    return 'internal';
  });

  readonly internalLink = computed(() => this.lang.link(this.href() ?? '/'));

  /** Real, language-prefixed URL for anchor links, so copy/middle-click work. */
  readonly anchorLink = computed(() => {
    const { path, fragment } = parseAnchorHref(this.href() ?? '');
    return `${path ? this.lang.link(path) : ''}#${fragment}`;
  });

  readonly classes = computed(
    () =>
      `btn btn--${this.variant()} btn--${this.size()}${this.block() ? ' btn--block' : ''}`,
  );

  /**
   * Take over plain left-clicks on anchor links so we can navigate (when the
   * target lives on another page), scroll smoothly and focus the section.
   * Modified clicks fall through to the browser's own new-tab handling.
   */
  onAnchorClick(event: MouseEvent): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.anchors.go(this.href()!);
  }
}
