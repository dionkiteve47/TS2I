import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { LocalizedString } from '../../core/models';
import { SettingsService } from '../../core/settings.service';
import { T } from '../admin-i18n';
import { FieldEditorComponent } from '../field-editor/field-editor.component';
import { LocalizationEditorComponent } from '../localization-editor/localization-editor.component';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FieldEditorComponent, LocalizationEditorComponent, LocalizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-settings.component.html',
  styleUrl: './admin-settings.component.scss',
})
export class AdminSettingsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);
  private readonly siteSettings = inject(SettingsService);

  readonly keys = signal<string[]>([]);
  readonly values = signal<Record<string, any>>({});
  readonly loading = signal(true);
  readonly busy = signal<string | null>(null);
  readonly toast = signal<{ msg: string; error?: boolean } | null>(null);
  readonly t = T;

  /**
   * Which groups are expanded. Every group starts collapsed: the page holds six
   * long forms and an editor almost always came to change just one of them.
   */
  private readonly openKeys = signal<Set<string>>(new Set());

  private drafts: Record<string, any> = {};

  ngOnInit(): void {
    this.api.adminSettings().subscribe({
      next: (s) => {
        const obj = s as Record<string, any>;
        this.keys.set(Object.keys(obj));
        this.values.set(JSON.parse(JSON.stringify(obj)));
        this.drafts = JSON.parse(JSON.stringify(obj));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  /** Friendly heading for a group — setting keys are storage names, not UI labels. */
  title(key: string): LocalizedString | string {
    return T.settingsGroups[key]?.title ?? key;
  }

  description(key: string): LocalizedString | null {
    return T.settingsGroups[key]?.description ?? null;
  }

  isOpen(key: string): boolean {
    return this.openKeys().has(key);
  }

  toggle(key: string): void {
    const next = new Set(this.openKeys());
    if (!next.delete(key)) next.add(key);
    this.openKeys.set(next);
  }

  allOpen(): boolean {
    return this.keys().length > 0 && this.openKeys().size === this.keys().length;
  }

  toggleAll(): void {
    this.openKeys.set(this.allOpen() ? new Set() : new Set(this.keys()));
  }

  onChange(key: string, value: any): void {
    this.drafts[key] = value;
  }

  save(key: string): void {
    this.busy.set(key);
    const value = this.drafts[key];
    this.api.saveSetting(key, value).subscribe({
      next: () => {
        // The site in this tab (header, language guard, default redirect)
        // follows the save at once rather than on the next reload.
        this.siteSettings.patch(key, value);
        this.busy.set(null);
        this.notify(T.common.saved);
      },
      error: () => {
        this.busy.set(null);
        this.notify(T.common.saveFailed, true);
      },
    });
  }

  private notify(msg: LocalizedString, error = false): void {
    this.toast.set({ msg: this.lang.localize(msg), error });
    setTimeout(() => this.toast.set(null), 2500);
  }
}
