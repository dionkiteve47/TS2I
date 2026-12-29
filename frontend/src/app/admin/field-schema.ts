/**
 * Field-level hints for the admin editors, keyed by the JSON property name.
 *
 * The editors are generic (they walk arbitrary content JSON), so these tables
 * are how a raw string field becomes a friendly control: an image picker, a
 * dropdown of valid values, an icon grid or a page-link chooser.
 * Add a key here when you add a content field in docs/CONTENT-MODEL.md.
 */
import { LocalizedString } from '../core/models';
import { FIELD_LABELS, L } from './admin-i18n';

/** String fields that hold an image path → render the image picker. */
const IMAGE_KEYS = new Set(['image', 'coverImage', 'ogImage', 'logoPath', 'faviconPath']);

/** String fields that hold a video path or an external video link. */
const VIDEO_KEYS = new Set(['videoUrl', 'video']);

/**
 * Structural fields the CMS doesn't expose at all. Page addresses are wired to
 * routes and the seed, so they aren't editor decisions. Their values still
 * round-trip untouched: the editor emits a spread of the original object.
 */
const HIDDEN_KEYS = new Set(['path', 'pageSlug', 'slug']);

const TRADES = [
  { value: 'machine', label: L('Special machines', 'Machines spéciales', 'آلات خاصة') },
  { value: 'automation', label: L('Automation', 'Automatisme', 'الأتمتة') },
  { value: 'maintenance', label: L('Maintenance', 'Maintenance', 'الصيانة') },
  { value: 'laser', label: L('Laser cutting', 'Découpe laser', 'القصّ بالليزر') },
];

/** String fields whose value must be one of a fixed set → render a dropdown. */
const ENUM_KEYS: Record<string, { value: string; label: LocalizedString }[]> = {
  imageSide: [
    { value: 'right', label: L('Photo on the right', 'Photo à droite', 'الصورة على اليمين') },
    { value: 'left', label: L('Photo on the left', 'Photo à gauche', 'الصورة على اليسار') },
  ],
  tone: [
    { value: 'light', label: L('Light (drafting paper)', 'Clair (papier calque)', 'فاتح (ورق رسم)') },
    { value: 'dark', label: L('Dark (blueprint)', 'Sombre (plan bleu)', 'داكن (مخطّط أزرق)') },
  ],
  swatch: [
    { value: 'acrylic', label: L('Plexiglass / acrylic', 'Plexiglass / acrylique', 'بليكسيغلاس / أكريليك') },
    { value: 'wood', label: L('Wood / plywood', 'Bois / contreplaqué', 'خشب / رقائقي') },
    { value: 'mdf', label: L('MDF', 'MDF', 'MDF') },
    { value: 'textile', label: L('Fabric', 'Tissu', 'قماش') },
    { value: 'plastic', label: L('Plastic', 'Plastique', 'بلاستيك') },
    { value: 'leather', label: L('Leather', 'Cuir', 'جلد') },
    { value: 'card', label: L('Card / paper', 'Carton / papier', 'كرتون / ورق') },
    { value: 'rubber', label: L('Rubber / foam', 'Caoutchouc / mousse', 'مطاط / إسفنج') },
  ],
  /** A project's own trade — exactly one. */
  category: TRADES,
  /** A showcase's filter — may be "all trades". */
  trade: [{ value: '', label: L('All trades', 'Tous les métiers', 'كل المهن') }, ...TRADES],
};

/** Fields that point at a page/URL → render the link chooser. */
const LINK_KEYS = new Set(['href', 'ctaHref', 'secondaryHref']);

/** Icon names offered to editors — keep in sync with ICONS in shared/ui/icon. */
export const ICON_NAMES = [
  'gear', 'cpu', 'wrench', 'laser', 'conveyor', 'cube', 'flame', 'bolt', 'eye', 'layers',
  'ruler', 'shield', 'factory', 'car', 'textile', 'food', 'flask', 'box', 'sign', 'handshake',
  'clock', 'file', 'users', 'grid', 'check', 'phone', 'mail', 'map-pin',
];

/**
 * Arrays whose length is structural, addressed by their full path in the
 * content tree. Menu entries mirror real pages, so an editor adding a blank row
 * would publish a dead link; they reorder and relabel instead.
 */
const FIXED_ARRAYS = new Set(['navigation.items']);

export const isFixedArray = (path: string): boolean => FIXED_ARRAYS.has(path);
export const isImageKey = (key: string): boolean => IMAGE_KEYS.has(key);
export const isVideoKey = (key: string): boolean => VIDEO_KEYS.has(key);
export const isIconKey = (key: string): boolean => key === 'icon';
export const isLinkKey = (key: string): boolean => LINK_KEYS.has(key);
export const isHiddenKey = (key: string): boolean => HIDDEN_KEYS.has(key);
export const enumOptions = (key: string) => ENUM_KEYS[key];
export const isEnumKey = (key: string): boolean => key in ENUM_KEYS;

/**
 * Human label for a content field. Falls back to de-camel-casing the key, so a
 * newly added field is still readable before it gets a translation.
 */
export const fieldLabel = (key: string): LocalizedString | string =>
  FIELD_LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
