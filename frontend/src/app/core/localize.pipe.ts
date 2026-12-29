import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from './language.service';
import { LocalizedString } from './models';

/** Resolves a {en,fr,ar} value to the active locale. Impure so it updates on language switch. */
@Pipe({ name: 'localize', standalone: true, pure: false })
export class LocalizePipe implements PipeTransform {
  private readonly lang = inject(LanguageService);
  transform(value?: LocalizedString | string | null): string {
    return this.lang.localize(value);
  }
}
