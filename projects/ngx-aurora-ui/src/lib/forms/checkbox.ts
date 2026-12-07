import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { AuControlBase, AuErrorMessages } from './control-base';
import { FIELD_STYLES } from './field-styles';

/**
 * Native checkbox with a custom visual. Supports the `indeterminate` state
 * (announced as "mixed" by screen readers).
 */
@Component({
  selector: 'au-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="au-check" [class.au-check--disabled]="isDisabled()">
      <input
        type="checkbox"
        class="au-check__input"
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
      <span class="au-check__box" aria-hidden="true"></span>
      <span class="au-check__label">
        {{ label() }}
        @if (isRequired()) {
          <span class="au-field__required" aria-hidden="true">*</span>
        }
      </span>
    </label>
    @if (hint()) {
      <div class="au-field__hint au-check__indent" [id]="hintId">{{ hint() }}</div>
    }
    @if (errorText(); as message) {
      <div class="au-field__error au-check__indent" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [
    FIELD_STYLES,
    `
      .au-check {
        position: relative;
        display: inline-flex;
        align-items: flex-start;
        gap: var(--au-space-2);
        cursor: pointer;
      }
      .au-check--disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .au-check__input {
        position: absolute;
        inset: 0;
        width: 1.125rem;
        height: 1.125rem;
        margin: 0.1875rem 0 0;
        opacity: 0;
        cursor: inherit;
      }
      .au-check__box {
        flex: none;
        box-sizing: border-box;
        width: 1.125rem;
        height: 1.125rem;
        margin-block-start: 0.1875rem;
        border: 1.5px solid var(--au-color-border-strong);
        border-radius: var(--au-radius-sm);
        background: var(--au-color-surface) center / 0.75rem no-repeat;
        transition: background-color var(--au-duration-fast) var(--au-easing);
      }
      .au-check__input:checked + .au-check__box,
      .au-check__input:indeterminate + .au-check__box {
        border-color: var(--au-color-primary);
        background-color: var(--au-color-primary);
      }
      .au-check__input:checked + .au-check__box {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2.5 6.5l2.5 2.5 4.5-6'/%3E%3C/svg%3E");
      }
      .au-check__input:indeterminate + .au-check__box {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' stroke='white' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M3 6h6'/%3E%3C/svg%3E");
      }
      .au-check__input:focus-visible + .au-check__box {
        box-shadow: var(--au-focus-ring);
      }
      .au-check__input[aria-invalid='true'] + .au-check__box {
        border-color: var(--au-color-danger);
      }
      .au-check__indent {
        padding-inline-start: calc(1.125rem + var(--au-space-2));
      }
    `,
  ],
})
export class AuCheckbox extends AuControlBase<boolean> {
  readonly value = model(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });

  protected onToggle(event: Event): void {
    this.updateValue((event.target as HTMLInputElement).checked);
  }

  // Validators.requiredTrue reports its error under the `required` key.
  protected override get defaultMessages(): AuErrorMessages {
    return { required: (_e, label) => `${label} must be checked.` };
  }

  protected normalize(value: boolean | null | undefined): boolean {
    return !!value;
  }
}
