import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

export type BcButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type BcButtonSize = 'sm' | 'md' | 'lg';

/**
 * Applied to a native `<button>` or `<a>` so the element keeps all of its
 * built-in semantics, keyboard behaviour and form participation.
 *
 * ```html
 * <button bcButton variant="primary" (click)="save()">Save</button>
 * ```
 */
@Component({
  // Attribute selector on purpose: wrapping <button> in a custom element breaks
  // native semantics, form submission and `type` handling.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[bcButton], a[bcButton]',
  exportAs: 'bcButton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <span class="bc-button__spinner" aria-hidden="true"></span>
    }
    <span class="bc-button__label"><ng-content /></span>
  `,
  styles: `
    .bc-button {
      --_bg: var(--bc-color-primary);
      --_bg-hover: var(--bc-color-primary-hover);
      --_fg: var(--bc-color-on-primary);
      --_border: transparent;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--bc-space-2);
      height: var(--bc-control-height-md);
      padding-inline: var(--bc-space-4);
      border: 1px solid var(--_border);
      border-radius: var(--bc-radius-md);
      background: var(--_bg);
      color: var(--_fg);
      font: inherit;
      font-family: var(--bc-font-family);
      font-size: var(--bc-font-size-md);
      font-weight: var(--bc-font-weight-medium);
      line-height: 1;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--bc-duration-fast) var(--bc-easing),
        box-shadow var(--bc-duration-fast) var(--bc-easing);
    }
    .bc-button:hover:not(:disabled, [aria-disabled='true']) {
      background: var(--_bg-hover);
    }
    .bc-button:focus-visible {
      outline: none;
      box-shadow: var(--bc-focus-ring);
    }
    .bc-button:disabled,
    .bc-button[aria-disabled='true'] {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .bc-button--secondary {
      --_bg: var(--bc-color-surface);
      --_bg-hover: var(--bc-color-surface-hover);
      --_fg: var(--bc-color-text);
      --_border: var(--bc-color-border-strong);
    }
    .bc-button--ghost {
      --_bg: transparent;
      --_bg-hover: var(--bc-color-surface-hover);
      --_fg: var(--bc-color-primary);
    }
    .bc-button--danger {
      --_bg: var(--bc-color-danger);
      --_bg-hover: var(--bc-color-danger-hover);
      --_fg: var(--bc-color-on-danger);
    }
    .bc-button--sm {
      height: var(--bc-control-height-sm);
      padding-inline: var(--bc-space-3);
      font-size: var(--bc-font-size-sm);
    }
    .bc-button--lg {
      height: var(--bc-control-height-lg);
      padding-inline: var(--bc-space-5);
      font-size: var(--bc-font-size-lg);
    }
    .bc-button--icon {
      padding-inline: 0;
      aspect-ratio: 1;
    }
    .bc-button__spinner {
      width: 1em;
      height: 1em;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: bc-spin 0.7s linear infinite;
    }
    @keyframes bc-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bc-button__spinner {
        animation-duration: 2s;
      }
    }
  `,
})
export class BcButton {
  readonly variant = input<BcButtonVariant>('primary');
  readonly size = input<BcButtonSize>('md');
  /** Square button for a single icon. Give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /** Shows a spinner and marks the button busy. Clicks are still delivered, so guard in your handler. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly hostClass = computed(() =>
    [
      'bc-button',
      `bc-button--${this.variant()}`,
      `bc-button--${this.size()}`,
      this.iconOnly() ? 'bc-button--icon' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
