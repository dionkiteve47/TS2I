import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Technical line pictograms: 24×24, currentColor, square caps and mitred joins
 * (machined, not rounded). Brand marks (social, WhatsApp) are filled.
 * Add a name here AND to ICON_NAMES in admin/field-schema.ts to offer it to editors.
 */
const S = (inner: string, fill = false) =>
  `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${fill ? 'currentColor' : 'none'}" stroke="${
    fill ? 'none' : 'currentColor'
  }" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${inner}</svg>`;

export const ICONS: Record<string, string> = {
  // Trades
  gear: S('<path d="M10.3 3h3.4l.5 2.3 1.7.7 2-1.3 2.4 2.4-1.3 2 .7 1.7 2.3.5v3.4l-2.3.5-.7 1.7 1.3 2-2.4 2.4-2-1.3-1.7.7-.5 2.3h-3.4l-.5-2.3-1.7-.7-2 1.3-2.4-2.4 1.3-2-.7-1.7L3 13.7v-3.4l2.3-.5.7-1.7-1.3-2 2.4-2.4 2 1.3 1.7-.7Z"/><circle cx="12" cy="12" r="3.2"/>'),
  cpu: S('<rect x="6" y="6" width="12" height="12"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v2M12 3v2M15 3v2M9 19v2M12 19v2M15 19v2M3 9h2M3 12h2M3 15h2M19 9h2M19 12h2M19 15h2"/>'),
  wrench: S('<path d="M14.5 5.5a4.5 4.5 0 0 0-5.9 5.9L3.5 16.5a2.1 2.1 0 0 0 3 3l5.1-5.1a4.5 4.5 0 0 0 5.9-5.9l-2.7 2.7-2.4-.6-.6-2.4 2.7-2.7Z"/>'),
  laser: S('<path d="M8 3h8v5l-2 3h-4L8 8V3Z"/><path d="M12 12v5"/><path d="M4 21h16"/><path d="M12 17.5l-3 2M12 17.5l3 2"/>'),
  conveyor: S('<rect x="3.5" y="5" width="7" height="6"/><rect x="13" y="7" width="6" height="4"/><path d="M2 13.5h20"/><circle cx="5" cy="17.5" r="1.6"/><circle cx="12" cy="17.5" r="1.6"/><circle cx="19" cy="17.5" r="1.6"/>'),
  cube: S('<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7L12 2.5Z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v10"/>'),
  flame: S('<path d="M12 21c-4 0-6.5-2.7-6.5-6 0-4 4-6 4.5-11 3 2 5 5 5 8 .9-.8 1.4-1.8 1.5-3 1.5 1.5 3 3.6 3 6 0 3.3-2.5 6-7.5 6Z"/>'),
  bolt: S('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  eye: S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  layers: S('<path d="M12 3 2 8l10 5 10-5-10-5Z"/><path d="m2 13 10 5 10-5"/>'),
  ruler: S('<path d="M3 16.5 16.5 3 21 7.5 7.5 21 3 16.5Z"/><path d="M7 12.5l1.5 1.5M9.5 10l2.5 2.5M12 7.5l1.5 1.5M14.5 5l2.5 2.5"/>'),
  shield: S('<path d="M12 3l7 3v5c0 4.6-3.1 7.9-7 9-3.9-1.1-7-4.4-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4"/>'),
  // Sectors
  factory: S('<path d="M3 21V10l5 3V10l5 3V10l5 3V4h3v17H3Z"/><path d="M7 17h2M11 17h2M15 17h2"/>'),
  car: S('<path d="M4 15.5V12l2.2-5h11.6L20 12v3.5H4Z"/><path d="M4 12h16"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>'),
  textile: S('<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c0 1.7-1.3 3-3 3S8 4.7 8 3Z"/>'),
  food: S('<path d="M12 21V8"/><path d="M12 8C9.5 8 8 6.5 8 4c2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Zm0 5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Zm0 5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Z"/>'),
  flask: S('<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>'),
  box: S('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>'),
  sign: S('<path d="M12 3v3M12 16v5"/><path d="M5 6h12l3 5-3 5H5V6Z"/>'),
  // Values / misc
  handshake: S('<path d="M2 9l4-3 4 2 2-1 2 1 4-2 4 3"/><path d="M2 9v5l4 4h2l2 2 2-1 2 1 2-2h2l4-4V9"/><path d="M8.5 12.5 11 15M11.5 11l3 3"/>'),
  clock: S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  file: S('<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  users: S('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.2a3.2 3.2 0 0 1 0 5.6M17 20a5.5 5.5 0 0 0-3-4.9"/>'),
  grid: S('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
  // UI
  phone: S('<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>'),
  mail: S('<rect x="3" y="5" width="18" height="14"/><path d="m3 6 9 7 9-7"/>'),
  'map-pin': S('<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  'arrow-right': S('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  'arrow-left': S('<path d="M20 12H5M11 6l-6 6 6 6"/>'),
  'arrow-up-right': S('<path d="M7 17 17 7M8 7h9v9"/>'),
  external: S('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),
  check: S('<path d="m4 12.5 5 5L20 6.5"/>'),
  plus: S('<path d="M12 4v16M4 12h16"/>'),
  minus: S('<path d="M4 12h16"/>'),
  close: S('<path d="M5 5l14 14M19 5 5 19"/>'),
  menu: S('<path d="M3 7h18M3 12h18M3 17h12"/>'),
  warning: S('<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17v.5"/>'),
  replay: S('<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3"/><path d="M3 4v5h5"/>'),
  upload: S('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>'),
  search: S('<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8 20.5 20.5"/>'),
  play: S('<path d="M8 5.5 18.5 12 8 18.5v-13Z"/>'),
  // Brand marks (filled)
  whatsapp: S('<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.5-.4Z"/>', true),
  facebook: S('<path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z"/>', true),
  instagram: S('<path d="M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.8-8.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 3.6c2.3 0 2.5 0 3.4.1 3.4.2 4.9 1.7 5 5 .1.9.1 1.2.1 3.3s0 2.4-.1 3.3c-.2 3.3-1.6 4.9-5 5-.9.1-1.2.1-3.4.1s-2.5 0-3.4-.1c-3.4-.2-4.9-1.7-5-5-.1-.9-.1-1.2-.1-3.3s0-2.4.1-3.3c.2-3.3 1.6-4.9 5-5 .9-.1 1.2-.1 3.4-.1Z"/>', true),
  linkedin: S('<path d="M6.9 8.6H3.6V20h3.3V8.6ZM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.5c0-3.1-.7-5.2-4.3-5.2-1.7 0-2.9.9-3.3 1.8V8.6H9.6V20h3.3v-5.6c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.4l.2-6.5Z"/>', true),
  youtube: S('<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"/>', true),
};

@Component({
  selector: 'ui-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
})
export class IconComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly name = input.required<string>();
  readonly size = input<number>(24);
  /** A parent may resize the icon responsively by setting `--icon-size` on it. */
  readonly dim = computed(() => `var(--icon-size, ${this.size()}px)`);

  readonly svg = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(ICONS[this.name()] ?? ICONS['grid']),
  );
}
