import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { BcControlBase } from './control-base';
import { FIELD_STYLES } from './field-styles';

/**
 * On/off toggle for settings that apply immediately. Uses a native
 * `<button role="switch">` so Space and Enter work out of the box.
 */
@Component({
  selector: 'bc-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bc-switch">
      <button
        type="button"
        role="switch"
        class="bc-switch__track"
        [id]="id"
        [attr.aria-checked]="value()"
        [attr.aria-labelledby]="id + '-label'"
        [attr.aria-describedby]="describedBy()"
        [disabled]="isDisabled()"
        (click)="toggle()"
        (blur)="markTouched()"
      >
        <span class="bc-switch__thumb" aria-hidden="true"></span>
      </button>
      <label class="bc-switch__label" [id]="id + '-label'" [for]="id">{{ label() }}</label>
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
      .bc-switch {
        display: inline-flex;
        align-items: center;
        gap: var(--bc-space-3);
      }
      .bc-switch__label {
        cursor: pointer;
      }
      .bc-switch__track {
        position: relative;
        flex: none;
        width: 2.5rem;
        height: 1.5rem;
        padding: 0;
        border: 1.5px solid var(--bc-color-border-strong);
        border-radius: var(--bc-radius-full);
        background: var(--bc-color-surface-muted);
        cursor: pointer;
        transition: background-color var(--bc-duration-normal) var(--bc-easing);
      }
      .bc-switch__thumb {
        position: absolute;
        top: 50%;
        left: 0.1875rem;
        width: 1rem;
        height: 1rem;
        border-radius: 50%;
        background: var(--bc-color-border-strong);
        transform: translateY(-50%);
        transition:
          transform var(--bc-duration-normal) var(--bc-easing),
          background-color var(--bc-duration-normal) var(--bc-easing);
      }
      .bc-switch__track[aria-checked='true'] {
        border-color: var(--bc-color-primary);
        background: var(--bc-color-primary);
      }
      .bc-switch__track[aria-checked='true'] .bc-switch__thumb {
        background: var(--bc-color-on-primary);
        transform: translate(1rem, -50%);
      }
      .bc-switch__track:focus-visible {
        outline: none;
        box-shadow: var(--bc-focus-ring);
      }
      .bc-switch__track:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    `,
  ],
})
export class BcSwitch extends BcControlBase<boolean> {
  readonly value = model(false);

  protected toggle(): void {
    this.updateValue(!this.value());
  }

  protected normalize(value: boolean | null | undefined): boolean {
    return !!value;
  }
}
