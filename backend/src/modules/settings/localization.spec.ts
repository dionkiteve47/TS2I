import { BadRequestException } from '@nestjs/common';
import { validateLocalization } from './localization';

describe('validateLocalization', () => {
  it('accepts a subset of languages whose default is enabled', () => {
    expect(
      validateLocalization({ languages: ['fr', 'ar'], defaultLanguage: 'ar' }),
    ).toEqual({ languages: ['fr', 'ar'], defaultLanguage: 'ar' });
  });

  it('drops duplicates and unknown codes, keeping the given order', () => {
    expect(
      validateLocalization({
        languages: ['ar', 'de', 'fr', 'ar'],
        defaultLanguage: 'fr',
      }),
    ).toEqual({ languages: ['ar', 'fr'], defaultLanguage: 'fr' });
  });

  it('keeps keys it does not know about', () => {
    expect(
      validateLocalization({
        languages: ['fr'],
        defaultLanguage: 'fr',
        note: 'x',
      }),
    ).toMatchObject({ note: 'x' });
  });

  it('refuses to switch every language off', () => {
    expect(() =>
      validateLocalization({ languages: [], defaultLanguage: 'fr' }),
    ).toThrow(BadRequestException);
    expect(() => validateLocalization({ defaultLanguage: 'fr' })).toThrow(
      BadRequestException,
    );
  });

  it('refuses a default language that is switched off', () => {
    expect(() =>
      validateLocalization({ languages: ['fr', 'en'], defaultLanguage: 'ar' }),
    ).toThrow(BadRequestException);
  });
});
