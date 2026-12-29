import { Injectable } from '@angular/core';
import { LanguageService } from '../../core/language.service';
import { Locale } from '../../core/models';

/**
 * A LanguageService for the admin preview subtree only.
 *
 * The real one flips `<html lang/dir>` on `set()`, which would drag the whole
 * admin panel into Arabic/RTL when previewing. This override keeps the locale
 * local to the preview — section components and the `localize` pipe inside the
 * preview resolve against it because it's provided at the component level.
 */
@Injectable()
export class PreviewLanguageService extends LanguageService {
  override set(locale: Locale): void {
    this.current.set(locale);
  }
}
