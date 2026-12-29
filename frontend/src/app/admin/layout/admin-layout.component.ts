import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { Locale, LOCALES } from '../../core/models';
import { BrandMarkComponent } from '../../shared/ui/brand-mark/brand-mark.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { T } from '../admin-i18n';

/** Short codes for the interface-language switcher, matching the public header. */
const LANG_LABELS: Record<Locale, string> = { en: 'EN', fr: 'FR', ar: 'ع' };

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, BrandMarkComponent, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly lang = inject(LanguageService);

  readonly user = this.auth.user;
  readonly menuOpen = signal(false);
  readonly t = T;
  readonly locales = LOCALES;
  readonly langLabels = LANG_LABELS;

  readonly nav = [
    { path: '/admin/pages', label: T.nav.pages, icon: 'file' },
    { path: '/admin/projects', label: T.nav.projects, icon: 'grid' },
    { path: '/admin/media', label: T.nav.media, icon: 'layers' },
    { path: '/admin/submissions', label: T.nav.submissions, icon: 'mail' },
    { path: '/admin/settings', label: T.nav.settings, icon: 'gear' },
  ];

  ngOnInit(): void {
    this.auth.loadMe().subscribe({
      error: () => this.logout(),
    });
  }

  link(path: string): string {
    return this.lang.link(path);
  }

  /** Switches the whole admin (and the URL's `:lang` segment) to another language. */
  switchLanguage(locale: Locale): void {
    this.lang.switchTo(locale);
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl(this.lang.link('/admin/login'));
  }
}
