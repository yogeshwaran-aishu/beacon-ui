import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';

export type BcTheme = 'light' | 'dark' | 'system';

/**
 * Switches the active colour theme by setting `data-bc-theme` on `<html>`.
 * The tokens in `beacon.css` react to that attribute, so no component needs
 * to know which theme is active.
 */
@Injectable({ providedIn: 'root' })
export class BcThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly _theme = signal<BcTheme>('system');

  /** The theme the user picked (may be `system`). */
  readonly theme = this._theme.asReadonly();

  /** The theme actually rendered, with `system` resolved against the OS setting. */
  readonly resolvedTheme = computed<'light' | 'dark'>(() => {
    const theme = this._theme();
    if (theme !== 'system') return theme;
    const view = this.document.defaultView;
    return view?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  constructor() {
    effect(() => {
      this.document.documentElement.setAttribute('data-bc-theme', this._theme());
    });
  }

  setTheme(theme: BcTheme): void {
    this._theme.set(theme);
  }

  toggle(): void {
    this._theme.set(this.resolvedTheme() === 'dark' ? 'light' : 'dark');
  }
}
