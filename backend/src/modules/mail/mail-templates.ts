/**
 * Trilingual confirmation emails sent to the PERSON who submitted a form
 * (contact, or a quote request). The staff notification is separate and lives
 * in SubmissionsService.
 *
 * Plain functions rather than a template engine: the surface is two short
 * emails, and Nodemailer wants an HTML string anyway.
 *
 * Email HTML is not web HTML — hence the table layout and inline styles. Most
 * clients (Outlook above all) strip <style> blocks and ignore flex/grid, so
 * every rule sits on the element it styles. Colours mirror
 * frontend/src/styles/_tokens.scss; they cannot reference CSS variables.
 */

export type MailLocale = 'en' | 'fr' | 'ar';

/** Resolve a caller-supplied locale to one we have copy for. French is the
 *  site's default language, so it is the fallback too. */
export function normalizeLocale(locale?: string): MailLocale {
  const l = (locale ?? '').toLowerCase().slice(0, 2);
  return l === 'en' || l === 'ar' ? l : 'fr';
}

const BLUEPRINT = '#141c4f';
const CYAN = '#2c9dd6';
const PAPER = '#eef1f5';
const INK = '#1b2552';
const MUTED = '#5b6584';

const COMPANY = 'TS2I — Technique Solution et Innovation Industriel';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Shared shell: centred card, blueprint header bar with a cyan rule, footer.
 * `dir` flips to rtl for Arabic so the whole card mirrors (docs/DESIGN-SYSTEM.md).
 */
function shell(locale: MailLocale, heading: string, bodyHtml: string): string {
  const rtl = locale === 'ar';
  const align = rtl ? 'right' : 'left';
  const font = rtl
    ? "'Segoe UI', Tahoma, Arial, sans-serif"
    : "'Segoe UI', Helvetica, Arial, sans-serif";

  return `<!DOCTYPE html>
<html dir="${rtl ? 'rtl' : 'ltr'}" lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:24px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #d5dbe6;">
    <tr><td style="background:${BLUEPRINT};padding:20px 28px;border-bottom:3px solid ${CYAN};font-family:${font};color:#ffffff;font-size:20px;font-weight:800;letter-spacing:.04em;text-align:${align};">TS2I</td></tr>
    <tr><td style="padding:28px;font-family:${font};color:${INK};font-size:15px;line-height:1.6;text-align:${align};">
      <h1 style="margin:0 0 16px;font-size:20px;color:${INK};">${escapeHtml(heading)}</h1>
      ${bodyHtml}
    </td></tr>
    <tr><td style="padding:16px 28px;border-top:1px solid #d5dbe6;font-family:${font};color:${MUTED};font-size:12px;text-align:${align};">${COMPANY}<br>Ben Arous, Tunisie</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

/** Two-column recap of what the visitor sent, so they keep a copy. */
function recap(rows: [string, string][], locale: MailLocale): string {
  const align = locale === 'ar' ? 'right' : 'left';
  const body = rows
    .filter(([, v]) => v.trim())
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:${MUTED};vertical-align:top;white-space:nowrap;text-align:${align};">${escapeHtml(k)}</td><td style="padding:6px 0;text-align:${align};">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('');
  return body
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0;border-top:1px solid #d5dbe6;width:100%;">${body}</table>`
    : '';
}

const COPY = {
  contact: {
    subject: {
      fr: 'Nous avons bien reçu votre message — TS2I',
      en: 'We received your message — TS2I',
      ar: 'لقد استلمنا رسالتك — TS2I',
    },
    heading: {
      fr: 'Merci, votre message est arrivé',
      en: 'Thank you, your message has arrived',
      ar: 'شكرًا، وصلتنا رسالتك',
    },
    intro: {
      fr: 'Un membre de notre équipe vous répond sous 24 heures ouvrées. Voici une copie de ce que vous nous avez envoyé :',
      en: 'A member of our team will reply within one working day. Here is a copy of what you sent us:',
      ar: 'سيردّ عليك أحد أعضاء فريقنا خلال يوم عمل واحد. هذه نسخة مما أرسلته إلينا:',
    },
  },
  quote: {
    subject: {
      fr: 'Votre demande de devis — TS2I',
      en: 'Your quote request — TS2I',
      ar: 'طلب عرض السعر الخاص بك — TS2I',
    },
    heading: {
      fr: 'Votre demande de devis est enregistrée',
      en: 'Your quote request is registered',
      ar: 'تم تسجيل طلب عرض السعر',
    },
    intro: {
      fr: "Notre bureau d'études étudie votre besoin et revient vers vous avec des questions ou une première estimation. Récapitulatif :",
      en: 'Our engineering team is reviewing your request and will come back with questions or a first estimate. Summary:',
      ar: 'يدرس مكتب الدراسات لدينا طلبك وسيعود إليك بأسئلة أو بتقدير أولي. ملخص الطلب:',
    },
  },
  labels: {
    name: { fr: 'Nom', en: 'Name', ar: 'الاسم' },
    company: { fr: 'Société', en: 'Company', ar: 'الشركة' },
    phone: { fr: 'Téléphone', en: 'Phone', ar: 'الهاتف' },
    need: { fr: 'Besoin', en: 'Need', ar: 'الحاجة' },
    deadline: { fr: 'Délai souhaité', en: 'Target date', ar: 'الأجل المطلوب' },
    message: { fr: 'Message', en: 'Message', ar: 'الرسالة' },
  },
  signoff: {
    fr: "L'équipe TS2I",
    en: 'The TS2I team',
    ar: 'فريق TS2I',
  },
} as const;

export interface ConfirmationData {
  name: string;
  company?: string;
  phone?: string;
  need?: string;
  deadline?: string;
  message?: string;
}

/** Confirmation for either form; `kind` picks the copy. */
export function confirmation(
  kind: 'contact' | 'quote',
  locale: MailLocale,
  d: ConfirmationData,
): { subject: string; html: string } {
  const c = COPY[kind];
  const lb = COPY.labels;
  const rows: [string, string][] = [
    [lb.name[locale], d.name],
    [lb.company[locale], d.company ?? ''],
    [lb.phone[locale], d.phone ?? ''],
    [lb.need[locale], d.need ?? ''],
    [lb.deadline[locale], d.deadline ?? ''],
    [lb.message[locale], d.message ?? ''],
  ];
  const body = `<p style="margin:0 0 8px;">${escapeHtml(c.intro[locale])}</p>${recap(rows, locale)}<p style="margin:16px 0 0;">${escapeHtml(COPY.signoff[locale])}</p>`;
  return {
    subject: c.subject[locale],
    html: shell(locale, c.heading[locale], body),
  };
}
