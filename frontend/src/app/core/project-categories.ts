import { LocalizedString, ProjectCategory } from './models';

const L = (en: string, fr: string, ar: string): LocalizedString => ({ en, fr, ar });

/** Display names for the four trades. `one` labels a card, `many` a filter tab. */
export const CATEGORY_LABELS: Record<ProjectCategory, { one: LocalizedString; many: LocalizedString; icon: string }> = {
  machine: {
    one: L('Special machine', 'Machine spéciale', 'آلة خاصة'),
    many: L('Special machines', 'Machines spéciales', 'آلات خاصة'),
    icon: 'gear',
  },
  automation: {
    one: L('Automation', 'Automatisme', 'أتمتة'),
    many: L('Automation', 'Automatisme', 'الأتمتة'),
    icon: 'cpu',
  },
  maintenance: {
    one: L('Maintenance', 'Maintenance', 'صيانة'),
    many: L('Maintenance', 'Maintenance', 'الصيانة'),
    icon: 'wrench',
  },
  laser: {
    one: L('Laser cutting', 'Découpe laser', 'قصّ بالليزر'),
    many: L('Laser cutting', 'Découpe laser', 'القصّ بالليزر'),
    icon: 'laser',
  },
};

export const categoryLabel = (c: string): LocalizedString =>
  CATEGORY_LABELS[c as ProjectCategory]?.one ?? L(c, c, c);
