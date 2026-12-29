import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';

const L = (en: string, fr: string, ar: string) => ({ en, fr, ar });

/** Opening band of every inner page: blueprint ground, title, intro, framed photo. */
@Component({
  selector: 'app-page-header-section',
  imports: [RouterLink, LocalizePipe, MediaUrlPipe, SrcsetPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-header-section.component.html',
  styleUrl: './page-header-section.component.scss',
})
export class PageHeaderSectionComponent {
  readonly content = input.required<Record<string, any>>();
  readonly lang = inject(LanguageService);
  readonly home = L('Home', 'Accueil', 'الرئيسية');
  readonly crumbs = L('Breadcrumb', "Fil d'Ariane", 'مسار التنقل');
}
