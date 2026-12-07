import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

export type AuButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AuButtonSize = 'sm' | 'md' | 'lg';

/**
 * Applied to a native `<button>` or `<a>` so the element keeps all of its
 * built-in semantics, keyboard behaviour and form participation.
 *
 * ```html
 * <button auButton variant="primary" (click)="save()">Save</button>
 * ```
 */
@Component({
  // Attribute selector on purpose: wrapping <button> in a custom element breaks
  // native semantics, form submission and `type` handling.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[auButton], a[auButton]',
  exportAs: 'auButton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'hostClass()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'loading() || null',
  },
  template: `
    @if (loading()) {
      <span class="au-button__spinner" aria-hidden="true"></span>
    }
    <span class="au-button__label"><ng-content /></span>
  `,
  styles: `
    .au-button {
      --_bg: var(--au-color-primary);
      --_bg-hover: var(--au-color-primary-hover);
      --_fg: var(--au-color-on-primary);
      --_border: transparent;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--au-space-2);
      height: var(--au-control-height-md);
      padding-inline: var(--au-space-4);
      border: 1px solid var(--_border);
      border-radius: var(--au-radius-md);
      background: var(--_bg);
      color: var(--_fg);
      font: inherit;
      font-family: var(--au-font-family);
      font-size: var(--au-font-size-md);
      font-weight: var(--au-font-weight-medium);
      line-height: 1;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--au-duration-fast) var(--au-easing),
        box-shadow var(--au-duration-fast) var(--au-easing);
    }
    .au-button:hover:not(:disabled, [aria-disabled='true']) {
      background: var(--_bg-hover);
    }
    .au-button:focus-visible {
      outline: none;
      box-shadow: var(--au-focus-ring);
    }
    .au-button:disabled,
    .au-button[aria-disabled='true'] {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .au-button--secondary {
      --_bg: var(--au-color-surface);
      --_bg-hover: var(--au-color-surface-hover);
      --_fg: var(--au-color-text);
      --_border: var(--au-color-border-strong);
    }
    .au-button--ghost {
      --_bg: transparent;
      --_bg-hover: var(--au-color-surface-hover);
      --_fg: var(--au-color-primary);
    }
    .au-button--danger {
      --_bg: var(--au-color-danger);
      --_bg-hover: var(--au-color-danger-hover);
      --_fg: var(--au-color-on-danger);
    }
    .au-button--sm {
      height: var(--au-control-height-sm);
      padding-inline: var(--au-space-3);
      font-size: var(--au-font-size-sm);
    }
    .au-button--lg {
      height: var(--au-control-height-lg);
      padding-inline: var(--au-space-5);
      font-size: var(--au-font-size-lg);
    }
    .au-button--icon {
      padding-inline: 0;
      aspect-ratio: 1;
    }
    .au-button__spinner {
      width: 1em;
      height: 1em;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: au-spin 0.7s linear infinite;
    }
    @keyframes au-spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .au-button__spinner {
        animation-duration: 2s;
      }
    }
  `,
})
export class AuButton {
  readonly variant = input<AuButtonVariant>('primary');
  readonly size = input<AuButtonSize>('md');
  /** Square button for a single icon. Give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /** Shows a spinner and marks the button busy. Clicks are still delivered, so guard in your handler. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly hostClass = computed(() =>
    [
      'au-button',
      `au-button--${this.variant()}`,
      `au-button--${this.size()}`,
      this.iconOnly() ? 'au-button--icon' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
