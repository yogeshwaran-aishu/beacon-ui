import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { BcControlBase } from './control-base';
import { FIELD_STYLES } from './field-styles';

export interface BcSelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Styled native `<select>`. Native select is used deliberately: it gives
 * platform-correct keyboard, touch and screen-reader behaviour for free.
 */
@Component({
  selector: 'bc-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="bc-field__label" [for]="id">
      {{ label() }}
      @if (isRequired()) {
        <span class="bc-field__required" aria-hidden="true">*</span>
      }
    </label>
    <div class="bc-select">
      <select
        class="bc-field__input bc-select__control"
        [id]="id"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [attr.aria-invalid]="errorText() ? true : null"
        [attr.aria-describedby]="describedBy()"
        (change)="onSelect($event)"
        (blur)="markTouched()"
      >
        @if (placeholder()) {
          <option value="" [selected]="selectedIndex() === -1" [disabled]="isRequired()">
            {{ placeholder() }}
          </option>
        }
        @for (option of options(); track $index) {
          <option
            [value]="$index"
            [selected]="$index === selectedIndex()"
            [disabled]="option.disabled"
          >
            {{ option.label }}
          </option>
        }
      </select>
      <svg class="bc-select__chevron" viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M4 6l4 4 4-4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
        />
      </svg>
    </div>
    @if (hint()) {
      <div class="bc-field__hint" [id]="hintId">{{ hint() }}</div>
    }
    @if (errorText(); as message) {
      <div class="bc-field__error" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [
    FIELD_STYLES,
    `
      .bc-select {
        position: relative;
      }
      .bc-select__control {
        appearance: none;
        padding-inline-end: var(--bc-space-6);
        cursor: pointer;
      }
      .bc-select__chevron {
        position: absolute;
        top: 50%;
        right: var(--bc-space-3);
        width: 1rem;
        height: 1rem;
        color: var(--bc-color-text-muted);
        transform: translateY(-50%);
        pointer-events: none;
      }
    `,
  ],
})
export class BcSelect<T = string> extends BcControlBase<T | null> {
  readonly value = model<T | null>(null);
  readonly options = input<BcSelectOption<T>[]>([]);
  readonly placeholder = input<string>('');
  /** How option values are compared. Override for object values. */
  readonly compareWith = input<(a: T | null, b: T | null) => boolean>((a, b) => a === b);

  protected readonly selectedIndex = computed(() => {
    const value = this.value();
    const compare = this.compareWith();
    return this.options().findIndex((o) => compare(o.value, value));
  });

  protected onSelect(event: Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    this.updateValue(raw === '' ? null : (this.options()[Number(raw)]?.value ?? null));
  }

  protected normalize(value: T | null | undefined): T | null {
    return value ?? null;
  }
}
