import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { AuControlBase } from './control-base';
import { FIELD_STYLES } from './field-styles';

export interface AuSelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/**
 * Styled native `<select>`. Native select is used deliberately: it gives
 * platform-correct keyboard, touch and screen-reader behaviour for free.
 */
@Component({
  selector: 'au-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="au-field__label" [for]="id">
      {{ label() }}
      @if (isRequired()) {
        <span class="au-field__required" aria-hidden="true">*</span>
      }
    </label>
    <div class="au-select">
      <select
        class="au-field__input au-select__control"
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
      <svg class="au-select__chevron" viewBox="0 0 16 16" aria-hidden="true">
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
      <div class="au-field__hint" [id]="hintId">{{ hint() }}</div>
    }
    @if (errorText(); as message) {
      <div class="au-field__error" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [
    FIELD_STYLES,
    `
      .au-select {
        position: relative;
      }
      .au-select__control {
        appearance: none;
        padding-inline-end: var(--au-space-6);
        cursor: pointer;
      }
      .au-select__chevron {
        position: absolute;
        top: 50%;
        right: var(--au-space-3);
        width: 1rem;
        height: 1rem;
        color: var(--au-color-text-muted);
        transform: translateY(-50%);
        pointer-events: none;
      }
    `,
  ],
})
export class AuSelect<T = string> extends AuControlBase<T | null> {
  readonly value = model<T | null>(null);
  readonly options = input<AuSelectOption<T>[]>([]);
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
