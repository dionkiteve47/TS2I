import { ChangeDetectionStrategy, Component, inject, RESPONSE_INIT } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { ButtonComponent } from '../../shared/ui/button/button.component';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** 404 — also sets the real HTTP status during SSR, so crawlers don't index it. */
@Component({
  selector: 'app-not-found',
  imports: [ButtonComponent, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
})
export class NotFoundComponent {
  readonly lang = inject(LanguageService);

  readonly t = {
    title: L('This part is not on the drawing', 'Cette pièce n\'est pas sur le plan', 'هذه القطعة غير موجودة في المخطّط'),
    text: L(
      'The page you asked for does not exist or has moved.',
      'La page demandée n\'existe pas ou a été déplacée.',
      'الصفحة المطلوبة غير موجودة أو نُقلت.',
    ),
    home: L('Back to home', 'Retour à l\'accueil', 'العودة إلى الرئيسية'),
    projects: L('See our projects', 'Voir nos réalisations', 'شاهد إنجازاتنا'),
  };

  constructor() {
    const init = inject(RESPONSE_INIT, { optional: true });
    if (init) init.status = 404;
  }
}
