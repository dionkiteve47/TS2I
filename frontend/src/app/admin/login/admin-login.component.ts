import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { LanguageService } from '../../core/language.service';
import { BrandMarkComponent } from '../../shared/ui/brand-mark/brand-mark.component';
import { LocalizePipe } from '../../core/localize.pipe';
import { Locale, LOCALES } from '../../core/models';
import { T } from '../admin-i18n';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [BrandMarkComponent, FormsModule, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss',
})
export class AdminLoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly lang = inject(LanguageService);

  email = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly t = T;
  readonly locales = LOCALES;
  readonly langLabels: Record<Locale, string> = { en: 'EN', fr: 'FR', ar: 'ع' };

  switchLanguage(locale: Locale): void {
    this.lang.switchTo(locale);
  }

  submit(): void {
    if (!this.email || !this.password) return;
    this.loading.set(true);
    this.error.set(false);
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        void this.router.navigateByUrl(this.lang.link('/admin/pages'));
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
