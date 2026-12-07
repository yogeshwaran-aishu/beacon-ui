/** Styles shared by every labelled form control. */
export const FIELD_STYLES = `
  :host {
    display: block;
    font-family: var(--bc-font-family);
    font-size: var(--bc-font-size-md);
    line-height: var(--bc-line-height);
    color: var(--bc-color-text);
  }
  .bc-field__label {
    display: block;
    margin-block-end: var(--bc-space-1);
    font-weight: var(--bc-font-weight-medium);
  }
  .bc-field__required {
    color: var(--bc-color-danger);
    margin-inline-start: 2px;
  }
  .bc-field__hint {
    margin-block-start: var(--bc-space-1);
    font-size: var(--bc-font-size-sm);
    color: var(--bc-color-text-muted);
  }
  .bc-field__error {
    display: flex;
    gap: var(--bc-space-1);
    margin-block-start: var(--bc-space-1);
    font-size: var(--bc-font-size-sm);
    color: var(--bc-color-danger);
  }
  .bc-field__input {
    box-sizing: border-box;
    width: 100%;
    height: var(--bc-control-height-md);
    padding-inline: var(--bc-space-3);
    border: 1px solid var(--bc-color-border-strong);
    border-radius: var(--bc-radius-md);
    background: var(--bc-color-surface);
    color: var(--bc-color-text);
    font: inherit;
    transition: box-shadow var(--bc-duration-fast) var(--bc-easing);
  }
  .bc-field__input::placeholder {
    color: var(--bc-color-text-muted);
  }
  .bc-field__input:focus-visible {
    outline: none;
    border-color: var(--bc-color-focus);
    box-shadow: var(--bc-focus-ring);
  }
  .bc-field__input[aria-invalid='true'] {
    border-color: var(--bc-color-danger);
  }
  .bc-field__input:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    background: var(--bc-color-surface-muted);
  }
`;
