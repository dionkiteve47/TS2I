import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString } from '../../core/models';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { T } from '../admin-i18n';
import {
  ICON_NAMES,
  enumOptions,
  fieldLabel,
  isEnumKey,
  isFixedArray,
  isHiddenKey,
  isIconKey,
  isImageKey,
  isLinkKey,
  isVideoKey,
} from '../field-schema';
import { ImagePickerComponent } from '../image-picker/image-picker.component';
import { LinkOptionsService } from '../link-options.service';

type Kind =
  | 'localized'
  | 'array'
  | 'object'
  | 'boolean'
  | 'number'
  | 'image'
  | 'video'
  | 'icon'
  | 'enum'
  | 'link'
  | 'string';

/**
 * Recursive editor for arbitrary section/settings content JSON. Detects
 * LocalizedString objects ({en,fr,ar}) and renders per-language fields; renders
 * arrays with add/remove/reorder and nested objects recursively.
 *
 * Strings are further specialised by key (see `field-schema.ts`) so editors get
 * an image picker, icon picker, dropdown or page-link chooser rather than a
 * free-text box. Structural fields (page paths) aren't rendered at all — they
 * still round-trip because every emit spreads the original object.
 */
@Component({
  selector: 'app-field-editor',
  standalone: true,
  imports: [ImagePickerComponent, IconComponent, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './field-editor.component.html',
  styleUrl: './field-editor.component.scss',
})
export class FieldEditorComponent {
  private readonly links = inject(LinkOptionsService);

  @Input() fieldKey = '';
  /** Dotted path from the content root, e.g. `navigation.items` — lets the
   *  schema lock a specific array without matching every key called "items". */
  @Input() path = '';
  @Input() value: any;
  @Output() valueChange = new EventEmitter<any>();

  readonly langs: Array<'en' | 'fr' | 'ar'> = ['fr', 'en', 'ar'];
  readonly iconNames = ICON_NAMES;
  readonly t = T;

  /** Structural arrays can be reordered but not grown or shrunk. */
  get isFixedList(): boolean {
    return isFixedArray(this.path);
  }

  childPath(key: string): string {
    return this.path ? `${this.path}.${key}` : key;
  }

  get kind(): Kind {
    const v = this.value;
    if (Array.isArray(v)) return 'array';
    if (v !== null && typeof v === 'object') return this.isLocalized(v) ? 'localized' : 'object';
    if (typeof v === 'boolean') return 'boolean';
    if (typeof v === 'number') return 'number';
    // String-ish: specialise by field name.
    if (isImageKey(this.fieldKey)) return 'image';
    if (isVideoKey(this.fieldKey)) return 'video';
    if (isIconKey(this.fieldKey)) return 'icon';
    if (isEnumKey(this.fieldKey)) return 'enum';
    if (isLinkKey(this.fieldKey)) return 'link';
    return 'string';
  }

  get options() {
    return enumOptions(this.fieldKey) ?? [];
  }

  /** Page links, plus whatever custom value is already set. */
  get linkOptions() {
    this.links.load();
    return this.links.options();
  }
  get isCustomLink(): boolean {
    const v = this.value ?? '';
    return !!v && !this.links.isKnown(v);
  }

  isLocalized(o: any): boolean {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
    const keys = Object.keys(o);
    return keys.length > 0 && keys.every((k) => k === 'en' || k === 'fr' || k === 'ar');
  }

  /** Editable keys only — structural ones are omitted from the form entirely. */
  keys(): string[] {
    return Object.keys(this.value ?? {}).filter((k) => !isHiddenKey(k));
  }

  label(key: string): LocalizedString | string {
    return fieldLabel(key);
  }

  isLong(key: string): boolean {
    return /body|text|desc|message|about|subtitle|note|quote|answer|address|summary|intro|challenge|solution|^a$/i.test(key);
  }

  private emit(v: any): void {
    this.value = v;
    this.valueChange.emit(v);
  }

  setString(val: string): void {
    this.emit(val);
  }
  setNumber(val: string): void {
    this.emit(val === '' ? null : Number(val));
  }
  setBool(val: boolean): void {
    this.emit(val);
  }
  setLocalized(lang: string, val: string): void {
    this.emit({ ...this.value, [lang]: val });
  }
  setKey(key: string, val: any): void {
    this.emit({ ...this.value, [key]: val });
  }
  setItem(i: number, val: any): void {
    const a = [...this.value];
    a[i] = val;
    this.emit(a);
  }

  /** `__custom__` switches the link field to free text for external URLs. */
  setLink(val: string): void {
    this.emit(val === '__custom__' ? 'https://' : val);
  }

  add(): void {
    const a = [...(this.value ?? [])];
    a.push(this.blank(a[0]));
    this.emit(a);
  }
  remove(i: number): void {
    this.emit(this.value.filter((_: any, idx: number) => idx !== i));
  }
  move(i: number, dir: number): void {
    const a = [...this.value];
    const j = i + dir;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    this.emit(a);
  }

  private blank(sample: any): any {
    if (Array.isArray(sample)) return [];
    if (sample && typeof sample === 'object') {
      if (this.isLocalized(sample)) return { en: '', fr: '', ar: '' };
      const o: any = {};
      for (const k of Object.keys(sample)) o[k] = this.blank(sample[k]);
      return o;
    }
    if (typeof sample === 'number') return 0;
    if (typeof sample === 'boolean') return false;
    return '';
  }
}
