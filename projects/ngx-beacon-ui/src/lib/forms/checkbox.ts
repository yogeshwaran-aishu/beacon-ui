import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { BcControlBase, BcErrorMessages } from './control-base';
import { FIELD_STYLES } from './field-styles';

/**
 * Native checkbox with a custom visual. Supports the `indeterminate` state
 * (announced as "mixed" by screen readers).
 */
@Component({
  selector: 'bc-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="bc-check" [class.bc-check--disabled]="isDisabled()">
      <input
        type="checkbox"
        class="bc-check__input"
        [id]="id"
        [checked]="value()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [attr.aria-invalid]="errorText() ? true : null"
        [attr.aria-describedby]="describedBy()"
        (change)="onToggle($event)"
        (blur)="markTouched()"
      />
      <span class="bc-check__box" aria-hidden="true"></span>
      <span class="bc-check__label">
        {{ label() }}
        @if (isRequired()) {
          <span class="bc-field__required" aria-hidden="true">*</span>
        }
      </span>
    </label>
    @if (hint()) {
      <div class="bc-field__hint bc-check__indent" [id]="hintId">{{ hint() }}</div>
    }
    @if (errorText(); as message) {
      <div class="bc-field__error bc-check__indent" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [
    FIELD_STYLES,
    `
      .bc-check {
        position: relative;
        display: inline-flex;
        align-items: flex-start;
        gap: var(--bc-space-2);
        cursor: pointer;
      }
      .bc-check--disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .bc-check__input {
        position: absolute;
        inset: 0;
        width: 1.125rem;
        height: 1.125rem;
        margin: 0.1875rem 0 0;
        opacity: 0;
        cursor: inherit;
      }
      .bc-check__box {
        flex: none;
        box-sizing: border-box;
        width: 1.125rem;
        height: 1.125rem;
        margin-block-start: 0.1875rem;
        border: 1.5px solid var(--bc-color-border-strong);
        border-radius: var(--bc-radius-sm);
        background: var(--bc-color-surface) center / 0.75rem no-repeat;
        transition: background-color var(--bc-duration-fast) var(--bc-easing);
      }
      .bc-check__input:checked + .bc-check__box,
      .bc-check__input:indeterminate + .bc-check__box {
        border-color: var(--bc-color-primary);
        background-color: var(--bc-color-primary);
      }
      .bc-check__input:checked + .bc-check__box {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.5 6.5l2.5 2.5 4.5-6'/%3E%3C/svg%3E");
      }
      .bc-check__input:indeterminate + .bc-check__box {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' stroke='white' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M3 6h6'/%3E%3C/svg%3E");
      }
      .bc-check__input:focus-visible + .bc-check__box {
        box-shadow: var(--bc-focus-ring);
      }
      .bc-check__input[aria-invalid='true'] + .bc-check__box {
        border-color: var(--bc-color-danger);
      }
      .bc-check__indent {
        padding-inline-start: calc(1.125rem + var(--bc-space-2));
      }
    `,
  ],
})
export class BcCheckbox extends BcControlBase<boolean> {
  readonly value = model(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });

  protected onToggle(event: Event): void {
    this.updateValue((event.target as HTMLInputElement).checked);
  }

  // Validators.requiredTrue reports its error under the `required` key.
  protected override get defaultMessages(): BcErrorMessages {
    return { required: (_e, label) => `${label} must be checked.` };
  }

  protected normalize(value: boolean | null | undefined): boolean {
    return !!value;
  }
}
