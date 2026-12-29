import { ChangeDetectionStrategy, Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString, PageData, SectionData } from '../../core/models';
import { T } from '../admin-i18n';
import { FieldEditorComponent } from '../field-editor/field-editor.component';
import { sectionDefaults, sectionLabel } from '../section-catalog';
import { SectionPickerComponent } from '../section-picker/section-picker.component';
import { SectionPreviewComponent } from '../section-preview/section-preview.component';

@Component({
  selector: 'app-admin-page-editor',
  standalone: true,
  imports: [
    RouterLink,
    LocalizePipe,
    FieldEditorComponent,
    SectionPickerComponent,
    SectionPreviewComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-page-editor.component.html',
  styleUrl: './admin-page-editor.component.scss',
})
export class AdminPageEditorComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  readonly lang = inject(LanguageService);

  readonly page = signal<PageData | null>(null);
  readonly loading = signal(true);
  readonly busy = signal<string | null>(null);
  readonly toast = signal<{ msg: string; error?: boolean } | null>(null);
  readonly meta = signal<any>(null);
  readonly adding = signal(false);
  /** Page details/SEO is collapsed like the sections — it is rarely edited. */
  readonly metaOpen = signal(false);

  /**
   * The one expanded section, or null when everything is collapsed (the state
   * the page loads in). A strict accordion: opening a section closes the
   * previous one, so at most a single live preview is ever mounted — the whole
   * point of the collapse, since a preview renders the real site components.
   */
  readonly openId = signal<string | null>(null);
  /** Section id whose "more actions" menu is open. */
  readonly menuId = signal<string | null>(null);

  /**
   * Draft content per section id, held in a signal so the live preview
   * re-renders as the editor types.
   */
  readonly drafts = signal<Record<string, any>>({});
  /** Section ids whose draft differs from what's saved. */
  readonly dirty = signal<Record<string, boolean>>({});

  readonly sectionLabel = sectionLabel;
  readonly t = T;

  /** "Back" points the other way in RTL. */
  backArrow(): string {
    return this.lang.isRtl() ? '→' : '←';
  }

  private metaDraft: any = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  private load(id: string): void {
    this.loading.set(true);
    this.api.adminPage(id).subscribe({
      next: (p) => {
        this.page.set(p);
        this.drafts.set(Object.fromEntries(p.sections.map((s) => [s.id, clone(s.content)])));
        this.dirty.set({});
        const m = { title: p.title, seo: p.seo };
        this.meta.set(clone(m));
        this.metaDraft = clone(m);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify(T.common.saveFailed, true);
      },
    });
  }

  /** Draft content for a section, falling back to what was loaded. */
  draft(section: SectionData): any {
    return this.drafts()[section.id] ?? section.content;
  }

  isDirty(section: SectionData): boolean {
    return !!this.dirty()[section.id];
  }

  isOpen(section: SectionData): boolean {
    return this.openId() === section.id;
  }

  /** Accordion toggle; also closes any overflow menu left hanging open. */
  toggleOpen(section: SectionData): void {
    this.openId.set(this.isOpen(section) ? null : section.id);
    this.menuId.set(null);
  }

  isMenuOpen(section: SectionData): boolean {
    return this.menuId() === section.id;
  }

  toggleMenu(section: SectionData, event: Event): void {
    event.stopPropagation();
    this.menuId.set(this.isMenuOpen(section) ? null : section.id);
  }

  closeMenu(): void {
    this.menuId.set(null);
  }

  /**
   * A tap anywhere else dismisses the overflow menu. The trigger stops
   * propagation, so this never fires for the click that opened it.
   */
  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.menuId()) this.menuId.set(null);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.menuId.set(null);
  }

  /**
   * One line of the section's own content for the collapsed row, so a page of
   * identical "Text + image" chips is still scannable. Takes the first
   * localized string it finds, in the admin's language.
   */
  preview(section: SectionData): string {
    const found = firstText(this.draft(section));
    if (!found) return this.lang.localize(T.editor.empty);
    const text = this.lang.localize(found).trim().replace(/\s+/g, ' ');
    return text.length > 60 ? text.slice(0, 60) + '…' : text;
  }

  onContent(sectionId: string, content: any): void {
    this.drafts.set({ ...this.drafts(), [sectionId]: content });
    this.dirty.set({ ...this.dirty(), [sectionId]: true });
  }

  onMeta(value: any): void {
    this.metaDraft = value;
  }

  saveMeta(): void {
    const p = this.page();
    if (!p) return;
    this.busy.set('meta');
    this.api.updatePage(p.id, this.metaDraft).subscribe({
      next: () => {
        this.busy.set(null);
        this.notify(T.common.saved);
      },
      error: () => {
        this.busy.set(null);
        this.notify(T.common.saveFailed, true);
      },
    });
  }

  saveSection(section: SectionData): void {
    this.busy.set(section.id);
    const content = this.draft(section);
    this.api.updateSection(section.id, { content }).subscribe({
      next: () => {
        this.busy.set(null);
        section.content = clone(content);
        this.dirty.set({ ...this.dirty(), [section.id]: false });
        this.notify(T.common.saved);
      },
      error: () => {
        this.busy.set(null);
        this.notify(T.common.saveFailed, true);
      },
    });
  }

  /** Discards unsaved edits for one section. */
  revertSection(section: SectionData): void {
    this.drafts.set({ ...this.drafts(), [section.id]: clone(section.content) });
    this.dirty.set({ ...this.dirty(), [section.id]: false });
    this.notify(T.editor.discard);
  }

  toggleVisible(section: SectionData): void {
    this.menuId.set(null);
    this.api.updateSection(section.id, { isVisible: !section.isVisible }).subscribe({
      next: () => {
        section.isVisible = !section.isVisible;
        this.page.set({ ...this.page()! });
        this.notify(section.isVisible ? T.editor.show : T.editor.hidden);
      },
      error: () => this.notify(T.common.saveFailed, true),
    });
  }

  move(index: number, dir: number): void {
    const p = this.page();
    if (!p) return;
    const list = [...p.sections];
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    this.api.reorderSections(p.id, list.map((s) => s.id)).subscribe({
      next: () => {
        this.page.set({ ...p, sections: list });
        this.notify(T.editor.orderSaved);
      },
      error: () => this.notify(T.common.saveFailed, true),
    });
  }

  remove(section: SectionData): void {
    this.menuId.set(null);
    if (!confirm(this.lang.localize(T.editor.confirmDeleteSection))) return;
    this.api.deleteSection(section.id).subscribe({
      next: () => {
        this.load(this.page()!.id);
        this.notify(T.editor.sectionDeleted);
      },
      error: () => this.notify(T.common.saveFailed, true),
    });
  }

  addSection(type: string): void {
    const p = this.page();
    if (!p || !type) return;
    this.busy.set('add');
    this.api.addSection(p.id, { type, content: sectionDefaults(type) }).subscribe({
      next: () => {
        this.busy.set(null);
        this.adding.set(false);
        this.load(p.id);
        this.notify(T.editor.sectionAdded);
      },
      error: () => {
        this.busy.set(null);
        this.notify(T.common.saveFailed, true);
      },
    });
  }

  private notify(msg: LocalizedString | string, error = false): void {
    this.toast.set({ msg: this.lang.localize(msg), error });
    setTimeout(() => this.toast.set(null), 2600);
  }
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/**
 * Depth-first hunt for the first `{en,fr,ar}` value in a section's content —
 * usually its heading — used as the collapsed row's summary line.
 */
function firstText(value: any): LocalizedString | null {
  if (!value || typeof value !== 'object') return null;
  if (typeof value.en === 'string' || typeof value.fr === 'string') {
    return value as LocalizedString;
  }
  for (const child of Array.isArray(value) ? value : Object.values(value)) {
    const found = firstText(child);
    if (found) return found;
  }
  return null;
}
