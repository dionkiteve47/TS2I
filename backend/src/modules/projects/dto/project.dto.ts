import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

/** The four TS2I trades. Kept in sync with the frontend's PROJECT_CATEGORIES. */
export const PROJECT_CATEGORIES = [
  'machine',
  'automation',
  'maintenance',
  'laser',
] as const;

/** Slugs end up in URLs (/fr/realisations/<slug>): lowercase, digits, hyphens. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MESSAGE = 'slug must be lowercase words joined by hyphens';

export class CreateProjectDto {
  @IsString()
  @Matches(SLUG, { message: SLUG_MESSAGE })
  @MaxLength(80)
  slug!: string;

  @IsObject()
  title!: Record<string, unknown>;

  @IsIn(PROJECT_CATEGORIES)
  category!: string;

  @IsOptional() @IsObject() sector?: Record<string, unknown>;
  @IsOptional() @IsString() @MaxLength(120) client?: string;
  @IsOptional() @IsInt() year?: number | null;
  @IsOptional() @IsObject() summary?: Record<string, unknown>;
  @IsOptional() @IsObject() challenge?: Record<string, unknown>;
  @IsOptional() @IsObject() solution?: Record<string, unknown>;
  @IsOptional() @IsArray() specs?: unknown[];
  @IsOptional() @IsString() coverImage?: string;
  @IsOptional() @IsArray() gallery?: unknown[];
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() isPublished?: boolean;
  @IsOptional() @IsInt() order?: number;
}

/** Every field optional on update; the slug may change (old URLs then 404). */
export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @Matches(SLUG, { message: SLUG_MESSAGE })
  @MaxLength(80)
  slug?: string;

  @IsOptional() @IsObject() title?: Record<string, unknown>;
  @IsOptional() @IsIn(PROJECT_CATEGORIES) category?: string;
  @IsOptional() @IsObject() sector?: Record<string, unknown>;
  @IsOptional() @IsString() @MaxLength(120) client?: string;
  @IsOptional() @IsInt() year?: number | null;
  @IsOptional() @IsObject() summary?: Record<string, unknown>;
  @IsOptional() @IsObject() challenge?: Record<string, unknown>;
  @IsOptional() @IsObject() solution?: Record<string, unknown>;
  @IsOptional() @IsArray() specs?: unknown[];
  @IsOptional() @IsString() coverImage?: string;
  @IsOptional() @IsArray() gallery?: unknown[];
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() isPublished?: boolean;
  @IsOptional() @IsInt() order?: number;
}

export class ReorderProjectsDto {
  @IsArray()
  @IsString({ each: true })
  orderedIds!: string[];
}
