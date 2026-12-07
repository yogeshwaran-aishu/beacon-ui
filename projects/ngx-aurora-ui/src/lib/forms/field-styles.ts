/** Styles shared by every labelled form control. */
export const FIELD_STYLES = `
  :host {
    display: block;
    font-family: var(--au-font-family);
    font-size: var(--au-font-size-md);
    line-height: var(--au-line-height);
    color: var(--au-color-text);
  }
  .au-field__label {
    display: block;
    margin-block-end: var(--au-space-1);
    font-weight: var(--au-font-weight-medium);
  }
  .au-field__required {
    color: var(--au-color-danger);
    margin-inline-start: 2px;
  }
  .au-field__hint {
    margin-block-start: var(--au-space-1);
    font-size: var(--au-font-size-sm);
    color: var(--au-color-text-muted);
  }
  .au-field__error {
    display: flex;
    gap: var(--au-space-1);
    margin-block-start: var(--au-space-1);
    font-size: var(--au-font-size-sm);
    color: var(--au-color-danger);
  }
  .au-field__input {
    box-sizing: border-box;
    width: 100%;
    height: var(--au-control-height-md);
    padding-inline: var(--au-space-3);
    border: 1px solid var(--au-color-border-strong);
    border-radius: var(--au-radius-md);
    background: var(--au-color-surface);
    color: var(--au-color-text);
    font: inherit;
    transition: box-shadow var(--au-duration-fast) var(--au-easing);
  }
  .au-field__input::placeholder {
    color: var(--au-color-text-muted);
  }
  .au-field__input:focus-visible {
    outline: none;
    border-color: var(--au-color-focus);
    box-shadow: var(--au-focus-ring);
  }
  .au-field__input[aria-invalid='true'] {
    border-color: var(--au-color-danger);
  }
  .au-field__input:disabled {
    opacity: 0.55;
    cursor: not-allowed;
    background: var(--au-color-surface-muted);
  }
`;
