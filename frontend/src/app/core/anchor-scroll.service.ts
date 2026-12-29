import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageService } from './language.service';

/**
 * How long to keep looking for the target element. Page sections are fetched
 * from the API, so after a cross-page navigation the anchor is not in the DOM
 * on the next frame.
 */
const MAX_WAIT_MS = 4000;

/** Anchor of the quote form, rendered by the contact page's `contactBlock` section. */
export const QUOTE_ANCHOR = 'devis';
export const QUOTE_HREF = `/contact#${QUOTE_ANCHOR}`;

export interface AnchorTarget {
  /** Path without the language prefix, e.g. `/contact`. Empty = current page. */
  path: string;
  /** Element id, without the leading `#`. */
  fragment: string;
}

/** Split `/contact#devis` into its path and fragment. */
export function parseAnchorHref(href: string): AnchorTarget {
  const [path = '', fragment = ''] = href.split('#');
  return { path, fragment };
}

@Injectable({ providedIn: 'root' })
export class AnchorScrollService {
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly lang = inject(LanguageService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /**
   * Send the visitor to an in-page anchor such as `/contact#devis`.
   * Same page → scroll straight to it; another page → navigate first, then
   * scroll once the section has rendered. Either way the section's first form
   * field ends up focused, so "Request a quote" really does start the form.
   */
  go(href: string): void {
    if (!this.isBrowser) return;
    const { path, fragment } = parseAnchorHref(href);
    if (!fragment) return;

    if (!path || this.lang.link(path) === this.currentPath()) {
      // Already here: just reveal it, but put the fragment in the address bar so
      // the URL stays copyable. replaceState avoids both the browser's instant
      // jump and a junk history entry.
      this.doc.defaultView?.history.replaceState(
        this.doc.defaultView.history.state,
        '',
        `${this.currentPath()}#${fragment}`,
      );
      void this.reveal(fragment);
      return;
    }
    void this.router
      .navigate([this.lang.link(path)], { fragment })
      .then(() => this.reveal(fragment));
  }

  private currentPath(): string {
    return this.router.url.split('#')[0].split('?')[0];
  }

  private async reveal(fragment: string): Promise<void> {
    const el = await this.waitFor(fragment);
    if (!el) return;
    const reduced = this.doc.defaultView?.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    this.focusInside(el);
  }

  /** Poll for the element instead of giving up on the first miss. */
  private waitFor(id: string): Promise<HTMLElement | null> {
    const view = this.doc.defaultView;
    return new Promise((resolve) => {
      const deadline = Date.now() + MAX_WAIT_MS;
      const look = (): void => {
        const el = this.doc.getElementById(id);
        if (el) return resolve(el);
        if (!view || Date.now() > deadline) return resolve(null);
        view.requestAnimationFrame(look);
      };
      look();
    });
  }

  /**
   * Focus the section's first field so typing can begin immediately (pointer
   * devices); otherwise the section itself, so assistive tech still moves. `preventScroll` stops
   * the focus call from fighting the smooth scroll above.
   */
  private focusInside(el: HTMLElement): void {
    // On a touch screen focusing a field pops the keyboard over the form the
    // visitor is about to read — focus the section instead.
    const touch = this.doc.defaultView?.matchMedia('(pointer: coarse)').matches;
    const field = touch
      ? null
      : el.querySelector<HTMLElement>(
          'input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])',
        );
    const target = field ?? el;
    if (!field && !target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  }
}
