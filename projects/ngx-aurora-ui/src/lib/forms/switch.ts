import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { AuControlBase } from './control-base';
import { FIELD_STYLES } from './field-styles';

/**
 * On/off toggle for settings that apply immediately. Uses a native
 * `<button role="switch">` so Space and Enter work out of the box.
 */
@Component({
  selector: 'au-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="au-switch">
      <button
        type="button"
        role="switch"
        class="au-switch__track"
        [id]="id"
        [attr.aria-checked]="value()"
        [attr.aria-labelledby]="id + '-label'"
        [attr.aria-describedby]="describedBy()"
        [disabled]="isDisabled()"
        (click)="toggle()"
        (blur)="markTouched()"
      >
        <span class="au-switch__thumb" aria-hidden="true"></span>
      </button>
      <label class="au-switch__label" [id]="id + '-label'" [for]="id">{{ label() }}</label>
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
      .au-switch {
        display: inline-flex;
        align-items: center;
        gap: var(--au-space-3);
      }
      .au-switch__label {
        cursor: pointer;
      }
      .au-switch__track {
        position: relative;
        flex: none;
        width: 2.5rem;
        height: 1.5rem;
        padding: 0;
        border: 1.5px solid var(--au-color-border-strong);
        border-radius: var(--au-radius-full);
        background: var(--au-color-surface-muted);
        cursor: pointer;
        transition: background-color var(--au-duration-normal) var(--au-easing);
      }
      .au-switch__thumb {
        position: absolute;
        top: 50%;
        left: 0.1875rem;
        width: 1rem;
        height: 1rem;
        border-radius: 50%;
        background: var(--au-color-border-strong);
        transform: translateY(-50%);
        transition:
          transform var(--au-duration-normal) var(--au-easing),
          background-color var(--au-duration-normal) var(--au-easing);
      }
      .au-switch__track[aria-checked='true'] {
        border-color: var(--au-color-primary);
        background: var(--au-color-primary);
      }
      .au-switch__track[aria-checked='true'] .au-switch__thumb {
        background: var(--au-color-on-primary);
        transform: translate(1rem, -50%);
      }
      .au-switch__track:focus-visible {
        outline: none;
        box-shadow: var(--au-focus-ring);
      }
      .au-switch__track:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    `,
  ],
})
export class AuSwitch extends AuControlBase<boolean> {
  readonly value = model(false);

  protected toggle(): void {
    this.updateValue(!this.value());
  }

  protected normalize(value: boolean | null | undefined): boolean {
    return !!value;
  }
}
