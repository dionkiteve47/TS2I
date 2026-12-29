/**
 * Catalogue of the section types an editor can add to a page.
 *
 * Each entry carries a plain-language name and description, a wireframe preview
 * (so the picker shows the *shape* of the section, not its code name), and the
 * default content used when the section is created. Defaults list EVERY field:
 * the field editor only renders keys a value actually has.
 *
 * Adding a section type = a component + a case in `section-renderer` + an entry
 * here + its shape in docs/CONTENT-MODEL.md (the `new-section-type` skill).
 */

import { LocalizedString } from '../core/models';
import { L } from './admin-i18n';

const LS = () => ({ fr: '', en: '', ar: '' });

// ── Wireframe helpers ────────────────────────────────────────
// Abstract 160×100 sketches in the site's palette.
const PAPER = '#eef1f5';
const INK = '#141c4f';
const LINE = '#9aa6bb';
const IMG = '#c7d2e4';
const CYAN = '#2c9dd6';

const W = (inner: string, bg = PAPER) =>
  `<svg viewBox="0 0 160 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
     <rect width="160" height="100" rx="4" fill="${bg}"/>${inner}</svg>`;
const b = (x: number, y: number, w: number, h: number, fill = INK, r = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const l = (x: number, y: number, w: number, h = 3, fill = LINE) => b(x, y, w, h, fill, 1.5);
const img = (x: number, y: number, w: number, h: number) => b(x, y, w, h, IMG, 1);
const rule = (x: number, y: number, w: number, c = LINE) => b(x, y, w, 0.8, c, 0);
const ruleV = (x: number, y: number, h: number, c = LINE) => b(x, y, 0.8, h, c, 0);

export type SectionGroup = 'Header' | 'Content' | 'Lists' | 'Projects' | 'Media' | 'Conversion';

export interface SectionKind {
  type: string;
  label: LocalizedString;
  description: LocalizedString;
  group: SectionGroup;
  wireframe: string;
  defaults: Record<string, any>;
}

export const SECTION_CATALOG: SectionKind[] = [
  {
    type: 'hero',
    label: L('Laser hero', 'Bannière laser', 'لافتة الليزر'),
    description: L(
      'The home page opening: headline, two buttons and the animated laser cutting a part. Use once, at the top of the home page.',
      'L’ouverture de l’accueil : titre, deux boutons et le laser animé qui découpe une pièce. Une seule fois, en haut de l’accueil.',
      'افتتاحية الصفحة الرئيسية: عنوان وزرّان والليزر المتحرّك الذي يقصّ قطعة. مرّة واحدة في أعلى الصفحة الرئيسية.',
    ),
    group: 'Header',
    wireframe: W(`${b(12, 26, 54, 7, '#fff')}${b(12, 37, 46, 7, '#fff')}${l(12, 50, 52, 3, '#8fa6c9')}${b(12, 60, 22, 8, CYAN)}${b(37, 60, 22, 8, 'none')}${b(80, 16, 68, 56, '#0e1440')}<rect x="92" y="28" width="44" height="30" rx="4" fill="none" stroke="#6cc4ef" stroke-width="1.2"/><circle cx="114" cy="43" r="7" fill="none" stroke="#6cc4ef"/>${rule(12, 82, 136, '#3a4a8a')}`, INK),
    defaults: {
      title: LS(),
      subtitle: LS(),
      primaryCta: { label: LS(), href: '/contact#devis' },
      secondaryCta: { label: LS(), href: '/realisations' },
      readout: [{ label: LS(), value: LS() }],
    },
  },
  {
    type: 'pageHeader',
    label: L('Page header', 'En-tête de page', 'ترويسة الصفحة'),
    description: L(
      'Title, introduction and a photo on the blueprint background. The first section of every inner page.',
      'Titre, introduction et photo sur le fond « plan ». La première section de chaque page intérieure.',
      'عنوان ومقدّمة وصورة على خلفية المخطّط. القسم الأول في كل صفحة داخلية.',
    ),
    group: 'Header',
    wireframe: W(`${l(12, 30, 24, 3, '#6cc4ef')}${b(12, 40, 60, 8, '#fff')}${l(12, 54, 56, 3, '#8fa6c9')}${l(12, 61, 44, 3, '#8fa6c9')}${img(92, 24, 56, 52)}`, INK),
    defaults: { title: LS(), intro: LS(), image: '' },
  },
  {
    type: 'serviceSelector',
    label: L('Trades selector', 'Sélecteur de métiers', 'محدِّد المهن'),
    description: L(
      'Your trades in a list; the visitor picks one to see its photo, description and key points.',
      'Vos métiers en liste ; le visiteur en choisit un pour voir sa photo, sa description et ses points clés.',
      'مهنكم في قائمة؛ يختار الزائر واحدة ليرى صورتها ووصفها ونقاطها الرئيسية.',
    ),
    group: 'Content',
    wireframe: W(`${b(12, 12, 50, 6)}${rule(12, 26, 54)}${b(12, 27, 3, 14, CYAN, 0)}${l(20, 32, 36, 4, INK)}${rule(12, 41, 54)}${l(20, 47, 30)}${rule(12, 56, 54)}${l(20, 62, 34)}${rule(12, 71, 54)}${img(76, 26, 72, 40)}${l(76, 72, 60)}${l(76, 79, 48)}`),
    defaults: {
      title: LS(),
      intro: LS(),
      items: [{ icon: 'gear', title: LS(), summary: LS(), bullets: [LS()], image: '', ctaLabel: LS(), href: '/solutions' }],
    },
  },
  {
    type: 'processChain',
    label: L('Process steps', 'Étapes du processus', 'مراحل العمل'),
    description: L(
      'Numbered steps drawn as a chain of dimensions, from the first meeting to commissioning.',
      'Des étapes numérotées dessinées comme une chaîne de cotes, du premier rendez-vous à la mise en service.',
      'مراحل مرقّمة مرسومة كسلسلة أبعاد، من أول لقاء إلى التشغيل.',
    ),
    group: 'Lists',
    wireframe: W(`${b(12, 14, 56, 6, '#fff')}${rule(12, 44, 136, '#6cc4ef')}${ruleV(12, 36, 16, '#6cc4ef')}${ruleV(57, 36, 16, '#6cc4ef')}${ruleV(102, 36, 16, '#6cc4ef')}${ruleV(147, 36, 16, '#6cc4ef')}${l(16, 58, 30, 4, '#fff')}${l(16, 66, 36, 3, '#8fa6c9')}${l(61, 58, 30, 4, '#fff')}${l(61, 66, 36, 3, '#8fa6c9')}${l(106, 58, 30, 4, '#fff')}${l(106, 66, 36, 3, '#8fa6c9')}`, INK),
    defaults: { title: LS(), intro: LS(), steps: [{ title: LS(), text: LS() }] },
  },
  {
    type: 'projectsShowcase',
    label: L('Projects showcase', 'Vitrine de réalisations', 'واجهة الإنجازات'),
    description: L(
      'Shows projects from Admin → Projects. Choose a trade, featured only, how many, and whether visitors can filter.',
      'Affiche les réalisations de Admin → Réalisations. Choisissez un métier, « à la une » seulement, combien, et si le visiteur peut filtrer.',
      'تعرض الإنجازات من الإدارة ← الإنجازات. اختاروا مهنة، والمميّزة فقط، والعدد، وإمكانية التصفية.',
    ),
    group: 'Projects',
    wireframe: W(`${b(12, 10, 50, 6)}${img(12, 24, 78, 58)}${img(96, 24, 22, 16)}${l(122, 28, 26)}${img(96, 46, 22, 16)}${l(122, 50, 26)}${img(96, 68, 22, 14)}${l(122, 72, 26)}`, '#fff'),
    defaults: {
      title: LS(),
      intro: LS(),
      trade: '',
      featuredOnly: false,
      limit: 6,
      showFilters: false,
      ctaLabel: LS(),
      ctaHref: '/realisations',
    },
  },
  {
    type: 'materialsTable',
    label: L('Materials table', 'Tableau des matières', 'جدول المواد'),
    description: L(
      'What the laser cuts and engraves, as a table with a sample of each material, plus a safety note.',
      'Ce que le laser découpe et grave, en tableau avec un échantillon de chaque matière, et une note de sécurité.',
      'ما يقصّه الليزر وينقشه، في جدول مع عيّنة لكل مادة وملاحظة سلامة.',
    ),
    group: 'Lists',
    wireframe: W(`${b(12, 10, 52, 6)}<rect x="12" y="24" width="136" height="52" fill="#fff" stroke="${INK}" stroke-width="1"/>${rule(12, 33, 136, INK)}${b(26, 38, 8, 8, '#a7d8ef', 0)}${l(40, 41, 30, 3, INK)}${l(80, 41, 20)}${rule(12, 50, 136)}${b(26, 54, 8, 8, '#c98f52', 0)}${l(40, 57, 30, 3, INK)}${l(80, 57, 20)}${rule(12, 66, 136)}${b(12, 82, 100, 8, '#e2e7ef', 0)}`, '#fff'),
    defaults: {
      title: LS(),
      intro: LS(),
      rows: [{ swatch: 'acrylic', material: LS(), cut: LS(), engrave: LS(), uses: LS() }],
      note: LS(),
      ctaLabel: LS(),
      ctaHref: '/laser',
    },
  },
  {
    type: 'splitFeature',
    label: L('Text + photo', 'Texte + photo', 'نص وصورة'),
    description: L(
      'A title, paragraphs and key points beside a framed photo. Light or dark background, photo left or right.',
      'Un titre, des paragraphes et des points clés à côté d’une photo encadrée. Fond clair ou sombre, photo à gauche ou à droite.',
      'عنوان وفقرات ونقاط رئيسية بجانب صورة مؤطّرة. خلفية فاتحة أو داكنة، والصورة يمينًا أو يسارًا.',
    ),
    group: 'Content',
    wireframe: W(`${b(12, 20, 60, 7)}${l(12, 34, 62)}${l(12, 41, 62)}${l(12, 48, 44)}${b(12, 58, 4, 4, CYAN, 0)}${l(20, 58, 30)}${b(12, 66, 4, 4, CYAN, 0)}${l(20, 66, 26)}${img(88, 18, 60, 64)}`),
    defaults: {
      title: LS(),
      body: LS(),
      bullets: [LS()],
      image: '',
      imageSide: 'right',
      tone: 'light',
      ctaLabel: LS(),
      ctaHref: '/contact#devis',
    },
  },
  {
    type: 'featureGrid',
    label: L('Icon list', 'Liste avec icônes', 'قائمة بأيقونات'),
    description: L(
      'Icon, title and short text in two ruled columns. For commitments, strengths or guarantees.',
      'Icône, titre et court texte en deux colonnes. Pour vos engagements, atouts ou garanties.',
      'أيقونة وعنوان ونص قصير في عمودين. للالتزامات أو نقاط القوة أو الضمانات.',
    ),
    group: 'Lists',
    wireframe: W(`${b(12, 10, 50, 6)}${rule(12, 26, 64)}${b(12, 32, 8, 8, CYAN, 1)}${l(26, 32, 36, 4, INK)}${l(26, 40, 44)}${rule(84, 26, 64)}${b(84, 32, 8, 8, CYAN, 1)}${l(98, 32, 36, 4, INK)}${l(98, 40, 44)}${rule(12, 56, 64)}${b(12, 62, 8, 8, CYAN, 1)}${l(26, 62, 36, 4, INK)}${l(26, 70, 44)}${rule(84, 56, 64)}${b(84, 62, 8, 8, CYAN, 1)}${l(98, 62, 36, 4, INK)}${l(98, 70, 44)}`, '#fff'),
    defaults: { title: LS(), intro: LS(), items: [{ icon: 'check', title: LS(), text: LS() }] },
  },
  {
    type: 'sectorsStrip',
    label: L('Industries strip', 'Bande des secteurs', 'شريط القطاعات'),
    description: L(
      'The industries you work with, as pictograms in a ruled strip.',
      'Les secteurs que vous accompagnez, en pictogrammes dans une bande quadrillée.',
      'القطاعات التي ترافقونها، في شكل رموز ضمن شريط مسطّر.',
    ),
    group: 'Lists',
    wireframe: W(`${b(12, 20, 60, 6)}<rect x="12" y="36" width="136" height="40" fill="none" stroke="${LINE}"/>${ruleV(35, 36, 40)}${ruleV(57, 36, 40)}${ruleV(80, 36, 40)}${ruleV(103, 36, 40)}${ruleV(125, 36, 40)}${b(17, 42, 8, 8, '#1756a4', 1)}${l(17, 64, 14, 3, INK)}${b(40, 42, 8, 8, '#1756a4', 1)}${l(40, 64, 14, 3, INK)}${b(63, 42, 8, 8, '#1756a4', 1)}${l(63, 64, 14, 3, INK)}`),
    defaults: { title: LS(), items: [{ icon: 'factory', name: LS() }] },
  },
  {
    type: 'galleryGrid',
    label: L('Photo gallery', 'Galerie photos', 'معرض الصور'),
    description: L(
      'A grid of photos with captions; visitors tap one to see it full size.',
      'Une grille de photos légendées ; le visiteur en touche une pour l’agrandir.',
      'شبكة صور مع تعليقات؛ يلمس الزائر صورة لتكبيرها.',
    ),
    group: 'Media',
    wireframe: W(`${b(12, 8, 46, 6)}${img(12, 20, 88, 58)}${img(104, 20, 44, 27)}${img(104, 51, 44, 27)}${img(12, 82, 44, 14)}${img(60, 82, 40, 14)}${img(104, 82, 44, 14)}`, '#fff'),
    defaults: { title: LS(), intro: LS(), items: [{ image: '', caption: LS() }] },
  },
  {
    type: 'faq',
    label: L('Questions & answers', 'Questions-réponses', 'أسئلة وأجوبة'),
    description: L(
      'Frequently asked questions that open one at a time.',
      'Questions fréquentes qui s’ouvrent une par une.',
      'أسئلة متكرّرة تُفتح واحدًا تلو الآخر.',
    ),
    group: 'Content',
    wireframe: W(`${b(12, 20, 40, 7)}${b(12, 31, 30, 7)}${rule(66, 18, 82)}${l(66, 24, 60, 4, INK)}${l(66, 32, 74)}${rule(66, 42, 82)}${l(66, 48, 56, 4, INK)}${rule(66, 58, 82)}${l(66, 64, 62, 4, INK)}${rule(66, 74, 82)}`),
    defaults: { title: LS(), items: [{ q: LS(), a: LS() }] },
  },
  {
    type: 'ctaBanner',
    label: L('Call-to-action banner', 'Bandeau d’appel à l’action', 'شريط الدعوة إلى الإجراء'),
    description: L(
      'A strong closing line with one or two buttons — usually the last section of a page.',
      'Une phrase de conclusion forte avec un ou deux boutons — en général la dernière section d’une page.',
      'جملة ختامية قوية مع زرّ أو زرّين — عادةً القسم الأخير في الصفحة.',
    ),
    group: 'Conversion',
    wireframe: W(`${b(12, 26, 70, 9, '#fff')}${l(12, 42, 60, 3, '#8fa6c9')}${b(12, 54, 28, 10, CYAN)}${b(44, 54, 28, 10, 'none')}<rect x="44" y="54" width="28" height="10" fill="none" stroke="#8fa6c9"/>${b(112, 34, 10, 10, CYAN)}${b(128, 48, 7, 7, '#1756a4')}${b(118, 58, 8, 8, '#e9edff')}`, INK),
    defaults: { title: LS(), text: LS(), ctaLabel: LS(), ctaHref: '/contact#devis', secondaryLabel: LS(), secondaryHref: '' },
  },
  {
    type: 'contactBlock',
    label: L('Contact & quote form', 'Contact & formulaire de devis', 'الاتصال ونموذج عرض السعر'),
    description: L(
      'Your contact details (from Settings → Contact), the map, and the quote request form.',
      'Vos coordonnées (depuis Paramètres → Coordonnées), la carte et le formulaire de demande de devis.',
      'بيانات الاتصال (من الإعدادات ← بيانات التواصل) والخريطة ونموذج طلب عرض السعر.',
    ),
    group: 'Conversion',
    wireframe: W(`${b(12, 12, 46, 6)}<rect x="12" y="24" width="56" height="30" fill="#fff" stroke="${INK}"/>${rule(12, 34, 56)}${rule(12, 44, 56)}${img(12, 58, 56, 30)}<rect x="78" y="12" width="70" height="76" fill="#fff" stroke="${LINE}"/>${b(78, 12, 70, 2, CYAN, 0)}${l(84, 22, 26)}${b(84, 28, 58, 7, '#e2e7ef', 0)}${l(84, 40, 26)}${b(84, 46, 58, 7, '#e2e7ef', 0)}${b(84, 58, 58, 16, '#e2e7ef', 0)}${b(84, 78, 30, 6, CYAN)}`),
    defaults: { title: LS(), intro: LS(), formTitle: LS(), showMap: true },
  },
];

/** Order of the picker's filter tabs. */
export const SECTION_GROUPS: SectionGroup[] = ['Header', 'Content', 'Lists', 'Projects', 'Media', 'Conversion'];

/** Display names for the picker's filter tabs. */
export const SECTION_GROUP_LABELS: Record<SectionGroup, LocalizedString> = {
  Header: L('Header', 'En-tête', 'الترويسة'),
  Content: L('Content', 'Contenu', 'المحتوى'),
  Lists: L('Lists', 'Listes', 'القوائم'),
  Projects: L('Projects', 'Réalisations', 'الإنجازات'),
  Media: L('Media', 'Médias', 'الوسائط'),
  Conversion: L('Conversion', 'Conversion', 'التحويل'),
};

const BY_TYPE = new Map(SECTION_CATALOG.map((s) => [s.type, s]));

export const sectionKind = (type: string): SectionKind | undefined => BY_TYPE.get(type);

/** Friendly name for a stored section type, falling back to the raw type. */
export const sectionLabel = (type: string): LocalizedString | string => BY_TYPE.get(type)?.label ?? type;

export const sectionDefaults = (type: string): Record<string, any> =>
  JSON.parse(JSON.stringify(BY_TYPE.get(type)?.defaults ?? {}));
