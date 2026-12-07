# 0004 — Form controls register on `NgControl` themselves

**Status:** Accepted

## Context

The usual way to write a `ControlValueAccessor` is to provide `NG_VALUE_ACCESSOR`. The control then can't see
its own `FormControl`, so it can't show validation errors, and every consumer writes the same
`@if (ctrl.touched && ctrl.errors?.required)` boilerplate.

## Decision

`AuControlBase` injects `NgControl` (`{ self: true, optional: true }`) and sets `ngControl.valueAccessor = this`.
It subscribes to `control.events` (Angular's unified control-event stream) and mirrors validity, touched state
and errors into signals. Errors become messages through a precedence chain:

`[error]` input > per-control `[errorMessages]` > subclass defaults > library defaults.

## Consequences

- `<au-text-field label="Email" [formControl]="email" />` shows "Email is required." after blur with no extra markup.
- `required` is detected from `Validators.required`, so the asterisk and `required` attribute stay in sync.
- Controls also work without `@angular/forms` through `[(value)]` (`model()` signals).
- Error text is linked with `aria-describedby`, and the input gets `aria-invalid`.
- The date picker contributes its own validators (`auDateParse`, `auDateMin`, `auDateMax`) through the same hook.
