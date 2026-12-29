import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString } from '../../core/models';
import { T } from '../admin-i18n';
import {
  SECTION_CATALOG,
  SECTION_GROUP_LABELS,
  SECTION_GROUPS,
  SectionGroup,
  SectionKind,
} from '../section-catalog';

/** "All" is a pseudo-group meaning "no filter". */
type Tab = 'All' | SectionGroup;

/**
 * "Add a section" chooser: a gallery of wireframe thumbnails so an editor picks
 * a layout by looking at it, instead of guessing from a type name like
 * `richTextIntro` in a dropdown.
 */
@Component({
  selector: 'app-section-picker',
  standalone: true,
  imports: [LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-picker.component.html',
  styleUrl: './section-picker.component.scss',
})
export class SectionPickerComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly pick = output<string>();

  readonly t = T;
  readonly selected = signal<string | null>(null);
  readonly group = signal<Tab>('All');

  readonly filterTabs: { value: Tab; label: LocalizedString }[] = [
    { value: 'All', label: T.picker.all },
    ...SECTION_GROUPS.map((g) => ({ value: g as Tab, label: SECTION_GROUP_LABELS[g] })),
  ];

  readonly items = computed<SectionKind[]>(() => {
    const g = this.group();
    return g === 'All' ? SECTION_CATALOG : SECTION_CATALOG.filter((s) => s.group === g);
  });

  readonly selectedKind = computed(() =>
    SECTION_CATALOG.find((s) => s.type === this.selected()),
  );

  private readonly wireframeCache = new Map<string, SafeHtml>();

  /** Wireframes are authored in-repo, not user input — safe to trust. */
  wireframe(kind: SectionKind): SafeHtml {
    let html = this.wireframeCache.get(kind.type);
    if (!html) {
      html = this.sanitizer.bypassSecurityTrustHtml(kind.wireframe);
      this.wireframeCache.set(kind.type, html);
    }
    return html;
  }

  choose(type: string): void {
    this.selected.set(type);
  }

  confirm(): void {
    const type = this.selected();
    if (type) this.pick.emit(type);
  }
}
