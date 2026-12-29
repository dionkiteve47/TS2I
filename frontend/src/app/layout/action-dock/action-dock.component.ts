import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AnchorScrollService, parseAnchorHref, QUOTE_HREF } from '../../core/anchor-scroll.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { SettingsService } from '../../core/settings.service';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/**
 * The visitor's three shortcuts, kept within reach.
 *
 * Phones (< 768px): a bottom strip — call the workshop, WhatsApp, request a
 * quote — under the thumb. Tablets and desktop: the round WhatsApp button.
 * Both appear once the page's own call-to-action buttons have scrolled away,
 * and the strip steps aside while a form field has focus (the on-screen
 * keyboard needs the room). Phone, WhatsApp and the CTA come from Settings.
 */
@Component({
  selector: 'app-action-dock',
  imports: [IconComponent, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './action-dock.component.html',
  styleUrl: './action-dock.component.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:focusin)': 'onFocusIn($event)',
    '(document:focusout)': 'typing.set(false)',
  },
})
export class ActionDockComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly anchors = inject(AnchorScrollService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  readonly lang = inject(LanguageService);

  /** Past the first half-screen: the hero's own buttons are out of view. */
  readonly scrolled = signal(false);
  /** A text field has focus — the keyboard is up. */
  readonly typing = signal(false);
  readonly shown = computed(() => this.scrolled() && !this.typing());

  private readonly contact = computed(() => this.settingsService.settings()?.contact);

  readonly phoneHref = computed(() => {
    const phone = this.contact()?.phones?.[0];
    return phone ? 'tel:' + phone.replace(/[^\d+]/g, '') : null;
  });

  readonly whatsappHref = computed(() => {
    const digits = (this.contact()?.whatsapp ?? '').replace(/[^\d]/g, '');
    return digits ? `https://wa.me/${digits}` : null;
  });

  readonly ctaLabel = computed(() => this.settingsService.settings()?.navigation?.ctaLabel);
  private readonly ctaHref = computed(
    () => this.settingsService.settings()?.navigation?.ctaHref || QUOTE_HREF,
  );

  /** Real, language-prefixed URL so long-press / copy still work. */
  readonly ctaLink = computed(() => {
    const href = this.ctaHref();
    if (/^https?:\/\//.test(href)) return href;
    const { path, fragment } = parseAnchorHref(href);
    return `${path ? this.lang.link(path) : ''}${fragment ? '#' + fragment : ''}`;
  });

  readonly t = {
    label: L('Quick contact', 'Contact rapide', 'تواصل سريع'),
    call: L('Call', 'Appeler', 'اتصل'),
    whatsapp: L('WhatsApp', 'WhatsApp', 'واتساب'),
  };

  onScroll(): void {
    const view = this.doc.defaultView;
    if (!view) return;
    this.scrolled.set(view.scrollY > view.innerHeight * 0.5);
  }

  onFocusIn(event: FocusEvent): void {
    const target = event.target as HTMLElement | null;
    this.typing.set(!!target?.matches?.('input, textarea, select, [contenteditable]'));
  }

  /** Same-site CTA: route (and scroll to the form) without a full page load. */
  goCta(event: MouseEvent): void {
    const href = this.ctaHref();
    if (/^https?:\/\//.test(href)) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (href.includes('#')) {
      this.anchors.go(href);
    } else {
      void this.router.navigateByUrl(this.lang.link(href));
    }
  }
}
