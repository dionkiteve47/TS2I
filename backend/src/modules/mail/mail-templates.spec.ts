import { confirmation, escapeHtml, normalizeLocale } from './mail-templates';

describe('mail templates', () => {
  it('normalizes unknown locales to French (the site default)', () => {
    expect(normalizeLocale(undefined)).toBe('fr');
    expect(normalizeLocale('de')).toBe('fr');
    expect(normalizeLocale('EN-gb')).toBe('en');
    expect(normalizeLocale('ar')).toBe('ar');
  });

  it('escapes HTML in visitor-supplied values', () => {
    expect(escapeHtml('<b>"x" & y</b>')).toBe(
      '&lt;b&gt;&quot;x&quot; &amp; y&lt;/b&gt;',
    );
    const { html } = confirmation('contact', 'fr', {
      name: '<script>alert(1)</script>',
    });
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('uses quote copy and recaps the need for a quote request', () => {
    const { subject, html } = confirmation('quote', 'en', {
      name: 'Sami',
      company: 'ACME',
      need: 'Special machine',
    });
    expect(subject).toContain('quote');
    expect(html).toContain('Special machine');
    expect(html).toContain('ACME');
  });

  it('mirrors the card for Arabic', () => {
    const { html } = confirmation('contact', 'ar', { name: 'سامي' });
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('text-align:right');
  });

  it('omits empty recap rows', () => {
    const { html } = confirmation('contact', 'fr', { name: 'Sami', phone: '' });
    expect(html).not.toContain('Téléphone');
  });
});
