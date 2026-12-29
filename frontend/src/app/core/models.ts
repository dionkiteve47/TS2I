export type Locale = 'en' | 'fr' | 'ar';
/** Display order everywhere (switcher, admin, sitemap): French first — the default. */
export const LOCALES: Locale[] = ['fr', 'en', 'ar'];

/** Each language's own name for itself (an endonym, so it reads the same in every UI language). */
export const LOCALE_NAMES: Record<Locale, string> = {
  fr: 'Français',
  en: 'English',
  ar: 'العربية',
};

export interface LocalizedString {
  en?: string;
  fr?: string;
  ar?: string;
  [k: string]: string | undefined;
}

export interface SectionData {
  id: string;
  type: string;
  order: number;
  isVisible: boolean;
  content: Record<string, any>;
}

export interface SeoData {
  title: LocalizedString;
  description: LocalizedString;
  ogImage?: string;
}

export interface PageData {
  id: string;
  slug: string;
  title: LocalizedString;
  seo: SeoData;
  status: string;
  order: number;
  sections: SectionData[];
}

export interface NavItem {
  label: LocalizedString;
  path: string;
  pageSlug?: string;
}

export interface SiteSettings {
  identity?: {
    name: string;
    legalName?: string;
    shortName: string;
    tagline: LocalizedString;
    logoPath: string;
    faviconPath?: string;
  };
  /** `languages` = the ones switched on for visitors; read it through SettingsService, never raw. */
  localization?: { languages: Locale[]; defaultLanguage: Locale };
  navigation?: { items: NavItem[]; ctaLabel: LocalizedString; ctaHref: string };
  contact?: {
    address: LocalizedString;
    phones: string[];
    emails: string[];
    whatsapp: string;
    hours: LocalizedString;
    mapLat?: number;
    mapLng?: number;
    mapEmbedUrl?: string;
  };
  social?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  footer?: {
    about: LocalizedString;
    copyright: LocalizedString;
  };
  [k: string]: any;
}

export interface MediaAsset {
  id: string;
  filename: string;
  path: string;
  alt: LocalizedString;
  mime: string;
  size: number;
  createdAt: string;
}

export interface Submission {
  id: string;
  kind: string;
  data: Record<string, any>;
  locale: string;
  status: string;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

/** The four trades a réalisation belongs to (mirrors backend PROJECT_CATEGORIES). */
export type ProjectCategory = 'machine' | 'automation' | 'maintenance' | 'laser';
export const PROJECT_CATEGORIES: ProjectCategory[] = ['machine', 'automation', 'maintenance', 'laser'];

export interface ProjectSpec {
  label: LocalizedString;
  value: LocalizedString;
}

export interface ProjectShot {
  image: string;
  caption: LocalizedString;
}

/** A réalisation (case study). See docs/CONTENT-MODEL.md → Projects. */
export interface Project {
  id: string;
  slug: string;
  title: LocalizedString;
  category: ProjectCategory;
  sector: LocalizedString;
  client: string;
  year: number | null;
  summary: LocalizedString;
  challenge: LocalizedString;
  solution: LocalizedString;
  specs: ProjectSpec[];
  coverImage: string;
  gallery: ProjectShot[];
  featured: boolean;
  isPublished: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectDetail extends Project {
  next: Pick<Project, 'slug' | 'title' | 'coverImage' | 'category'> | null;
}
