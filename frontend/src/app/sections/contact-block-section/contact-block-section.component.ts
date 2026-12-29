import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { QUOTE_ANCHOR } from '../../core/anchor-scroll.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { SettingsService } from '../../core/settings.service';
import { QuoteFormComponent } from '../../shared/quote-form/quote-form.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Only Google Maps embeds are framed (they are also the only frame-src in the CSP). */
const MAP_HOST = /^https:\/\/(www\.)?google\.[a-z.]+\/maps/;

/**
 * Contact details (from Settings → Contact, edited once for the whole site) and
 * the quote form. The form carries id="devis" so every "Request a quote" button
 * lands on it, scrolled and focused (AnchorScrollService).
 */
@Component({
  selector: 'app-contact-block-section',
  imports: [LocalizePipe, QuoteFormComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact-block-section.component.html',
  styleUrl: './contact-block-section.component.scss',
})
export class ContactBlockSectionComponent {
  readonly content = input.required<Record<string, any>>();
  private readonly settings = inject(SettingsService).settings;
  private readonly sanitizer = inject(DomSanitizer);

  readonly anchor = QUOTE_ANCHOR;
  readonly contact = computed(() => this.settings()?.contact);

  readonly phones = computed(() =>
    (this.contact()?.phones ?? []).map((p) => ({ label: p, href: 'tel:' + p.replace(/[^\d+]/g, '') })),
  );

  readonly whatsapp = computed(() => {
    const digits = (this.contact()?.whatsapp ?? '').replace(/[^\d]/g, '');
    return digits ? `https://wa.me/${digits}` : null;
  });

  readonly mapUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.contact()?.mapEmbedUrl ?? '';
    if (!this.content().showMap || !MAP_HOST.test(url)) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  readonly t = {
    address: L('Address', 'Adresse', 'العنوان'),
    phone: L('Phone', 'Téléphone', 'الهاتف'),
    email: L('Email', 'E-mail', 'البريد'),
    whatsapp: L('WhatsApp', 'WhatsApp', 'واتساب'),
    hours: L('Hours', 'Horaires', 'التوقيت'),
    write: L('Write on WhatsApp', 'Écrire sur WhatsApp', 'راسلونا على واتساب'),
    map: L('Map — TS2I workshop', 'Carte — atelier TS2I', 'خريطة — ورشة TS2I'),
  };
}
