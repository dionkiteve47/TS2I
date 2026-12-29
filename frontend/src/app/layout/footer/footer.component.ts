import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LOCALE_NAMES } from '../../core/models';
import { SettingsService } from '../../core/settings.service';
import { BrandMarkComponent } from '../../shared/ui/brand-mark/brand-mark.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/**
 * The footer is the drawing's title block (cartouche): a ruled grid of the
 * company's real particulars — name, site, trades, contact — not decoration.
 */
@Component({
  selector: 'app-footer',
  imports: [RouterLink, LocalizePipe, BrandMarkComponent, IconComponent, LanguageSwitcherComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  readonly lang = inject(LanguageService);
  private readonly settingsService = inject(SettingsService);

  readonly settings = this.settingsService.settings;
  readonly languageNames = LOCALE_NAMES;
  readonly identity = computed(() => this.settings()?.identity);
  readonly footer = computed(() => this.settings()?.footer);
  readonly contact = computed(() => this.settings()?.contact);
  readonly nav = computed(() => this.settings()?.navigation?.items ?? []);

  readonly phones = computed(() =>
    (this.contact()?.phones ?? []).map((p) => ({ label: p, href: 'tel:' + p.replace(/[^\d+]/g, '') })),
  );

  readonly socials = computed(() => {
    const s = this.settings()?.social ?? {};
    return (['facebook', 'instagram', 'linkedin', 'youtube'] as const)
      .map((key) => ({ key, url: (s[key] ?? '').trim() }))
      .filter((x) => isRealProfileUrl(x.url));
  });

  readonly copyright = computed(() =>
    this.lang.localize(this.footer()?.copyright).replace('{year}', String(new Date().getFullYear())),
  );

  readonly t = {
    company: L('Company', 'Raison sociale', 'الاسم التجاري'),
    site: L('Workshop', 'Atelier', 'الورشة'),
    trades: L('Trades', 'Métiers', 'المهن'),
    pages: L('Pages', 'Pages', 'الصفحات'),
    contact: L('Contact', 'Contact', 'الاتصال'),
    hours: L('Hours', 'Horaires', 'التوقيت'),
    language: L('Language', 'Langue', 'اللغة'),
    admin: L('Admin', 'Administration', 'الإدارة'),
  };
}

/** Seeded placeholders like `https://facebook.com/` are non-empty but lead nowhere. */
function isRealProfileUrl(url: string): boolean {
  if (!url) return false;
  try {
    return new URL(url).pathname.replace(/\/+$/, '').length > 0;
  } catch {
    return false;
  }
}
