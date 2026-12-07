import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { BcControlBase } from './control-base';
import { FIELD_STYLES } from './field-styles';

export type BcTextFieldType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';

/**
 * Labelled single-line text input. Works with reactive forms, template-driven
 * forms, or standalone via `[(value)]`.
 *
 * ```html
 * <bc-text-field label="Email" type="email" [formControl]="email" hint="We never share it." />
 * ```
 */
@Component({
  selector: 'bc-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="bc-field__label" [for]="id">
      {{ label() }}
      @if (isRequired()) {
        <span class="bc-field__required" aria-hidden="true">*</span>
      }
    </label>
    <input
      class="bc-field__input"
      [id]="id"
      [type]="type()"
      [value]="value()"
      [placeholder]="placeholder()"
      [attr.autocomplete]="autocomplete() || null"
      [disabled]="isDisabled()"
      [readOnly]="readonly()"
      [required]="isRequired()"
      [attr.aria-invalid]="errorText() ? true : null"
      [attr.aria-describedby]="describedBy()"
      (input)="onInput($event)"
      (blur)="markTouched()"
    />
    @if (hint()) {
      <div class="bc-field__hint" [id]="hintId">{{ hint() }}</div>
    }
    @if (errorText(); as message) {
      <div class="bc-field__error" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [FIELD_STYLES],
})
export class BcTextField extends BcControlBase<string> {
  readonly value = model('');
  readonly type = input<BcTextFieldType>('text');
  readonly placeholder = input('');
  readonly autocomplete = input<string>();
  readonly readonly = input(false, { transform: booleanAttribute });

  protected onInput(event: Event): void {
    this.updateValue((event.target as HTMLInputElement).value);
  }

  protected normalize(value: string | null | undefined): string {
    return value ?? '';
  }
}
