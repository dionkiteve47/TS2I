import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { Locale, LOCALE_NAMES, LOCALES, LocalizedString } from '../../core/models';
import { Localization, normalizeLocalization } from '../../core/localization';
import { T } from '../admin-i18n';

/**
 * Dedicated editor for the `localization` setting: switch each of the three
 * site languages on or off, and pick the default among the ones that are on.
 *
 * The generic field editor showed `languages` as a free-form array, which let
 * an editor type junk or delete every language. Here the two rules the site
 * relies on can't be broken: the default language is always on (its switch is
 * locked until another default is picked), so at least one language always is.
 * Switching a language off hides it from visitors only — its content is kept
 * and stays editable in the admin.
 */
@Component({
  selector: 'app-localization-editor',
  standalone: true,
  imports: [LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './localization-editor.component.html',
  styleUrl: './localization-editor.component.scss',
})
export class LocalizationEditorComponent {
  readonly value = input.required<Partial<Localization> | null>();
  readonly valueChange = output<Localization>();

  readonly locales = LOCALES;
  readonly names = LOCALE_NAMES;
  readonly t = T;

  /** Local edits; a stored value that breaks the rules is repaired on the next save. */
  readonly state = linkedSignal(() => normalizeLocalization(this.value()));

  isOn(locale: Locale): boolean {
    return this.state().languages.includes(locale);
  }

  isDefault(locale: Locale): boolean {
    return this.state().defaultLanguage === locale;
  }

  status(locale: Locale): LocalizedString {
    if (this.isDefault(locale)) return T.settings.languageIsDefault;
    return this.isOn(locale) ? T.settings.languageOn : T.settings.languageOff;
  }

  toggle(locale: Locale): void {
    if (this.isDefault(locale)) return;
    const on = this.state().languages;
    const languages = this.isOn(locale)
      ? on.filter((l) => l !== locale)
      : LOCALES.filter((l) => l === locale || on.includes(l));
    this.commit({ ...this.state(), languages });
  }

  setDefault(locale: Locale): void {
    if (!this.isOn(locale)) return;
    this.commit({ ...this.state(), defaultLanguage: locale });
  }

  private commit(next: Localization): void {
    this.state.set(next);
    // Spread the original so any key this editor doesn't know round-trips.
    this.valueChange.emit({ ...this.value(), ...next });
  }
}
