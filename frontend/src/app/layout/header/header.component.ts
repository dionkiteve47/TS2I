import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { SettingsService } from '../../core/settings.service';
import { BrandMarkComponent } from '../../shared/ui/brand-mark/brand-mark.component';
import { ButtonComponent } from '../../shared/ui/button/button.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { LanguageSwitcherComponent } from '../language-switcher/language-switcher.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Keep in sync with `$bp-nav` in styles/_mixins.scss. */
const DESKTOP_NAV_MIN = 1200;

/**
 * Every public page opens on a blueprint section, so the header starts
 * transparent with light text and turns solid blueprint once the page scrolls.
 */
@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    LocalizePipe,
    BrandMarkComponent,
    ButtonComponent,
    IconComponent,
    LanguageSwitcherComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:resize)': 'onResize()',
    '(document:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class HeaderComponent {
  readonly lang = inject(LanguageService);
  private readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);

  readonly solid = signal(false);
  readonly menuOpen = signal(false);

  readonly settings = this.settingsService.settings;
  readonly identity = computed(() => this.settings()?.identity);
  readonly nav = computed(() => this.settings()?.navigation?.items ?? []);
  readonly ctaLabel = computed(() => this.settings()?.navigation?.ctaLabel);
  readonly ctaHref = computed(() => this.settings()?.navigation?.ctaHref ?? '/contact#devis');
  readonly phone = computed(() => this.settings()?.contact?.phones?.[0] ?? '');
  readonly phoneHref = computed(() => 'tel:' + this.phone().replace(/[^\d+]/g, ''));

  readonly t = {
    home: L('TS2I — home', 'TS2I — accueil', 'TS2I — الرئيسية'),
    open: L('Open menu', 'Ouvrir le menu', 'فتح القائمة'),
    close: L('Close menu', 'Fermer le menu', 'إغلاق القائمة'),
    nav: L('Main navigation', 'Navigation principale', 'التنقل الرئيسي'),
  };

  constructor() {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.menuOpen.set(false));

    // Lock page scroll behind the open drawer.
    effect(() => {
      this.doc.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  onScroll(): void {
    this.solid.set((this.doc.defaultView?.scrollY ?? 0) > 24);
  }

  /** Rotating a tablet past the desktop breakpoint hides the drawer — release the scroll lock too. */
  onResize(): void {
    if (this.menuOpen() && (this.doc.defaultView?.innerWidth ?? 0) >= DESKTOP_NAV_MIN) {
      this.menuOpen.set(false);
    }
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  /** Home link must match exactly, otherwise "/fr" is active on every page. */
  exact(path: string): boolean {
    return !path || path === '/';
  }
}
