import {
  DestroyRef,
  Directive,
  ModelSignal,
  OnInit,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl, ValidationErrors, Validators } from '@angular/forms';
import { uniqueId } from '../core/id';

/** Maps a validation error key to a message, or to a function that builds one from the error payload. */
export type AuErrorMessages = Record<string, string | ((error: unknown, label: string) => string)>;

const DEFAULT_MESSAGES: AuErrorMessages = {
  required: (_e, label) => `${label} is required.`,
  email: 'Enter a valid email address.',
  minlength: (e) =>
    `Enter at least ${(e as { requiredLength: number }).requiredLength} characters.`,
  maxlength: (e) =>
    `Enter no more than ${(e as { requiredLength: number }).requiredLength} characters.`,
  min: (e) => `Enter a value of at least ${(e as { min: number }).min}.`,
  max: (e) => `Enter a value of at most ${(e as { max: number }).max}.`,
  pattern: 'Enter a value in the expected format.',
};

interface ControlState {
  invalid: boolean;
  touched: boolean;
  errors: ValidationErrors | null;
}

/**
 * Shared plumbing for every Aurora form control:
 *
 * - implements `ControlValueAccessor` by registering itself on the host's `NgControl`
 *   (no `NG_VALUE_ACCESSOR` provider, which lets us read the control's validity),
 * - exposes `value` as a `model()` so controls also work without `@angular/forms`,
 * - turns validation errors into an accessible, human-readable message.
 */
@Directive()
export abstract class AuControlBase<T> implements ControlValueAccessor, OnInit {
  /** Visible label. Required: every control needs an accessible name. */
  readonly label = input.required<string>();
  /** Supporting text rendered under the control and linked with `aria-describedby`. */
  readonly hint = input<string>();
  /** Explicit error message. Overrides messages derived from the form control. */
  readonly error = input<string | null | undefined>();
  /** Per-control overrides for validation messages, keyed by error key. */
  readonly errorMessages = input<AuErrorMessages>({});
  readonly required = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  abstract readonly value: ModelSignal<T>;

  protected readonly id = uniqueId('au-control');
  protected readonly hintId = `${this.id}-hint`;
  protected readonly errorId = `${this.id}-error`;

  protected readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly formDisabled = signal(false);
  private readonly controlState = signal<ControlState>({
    invalid: false,
    touched: false,
    errors: null,
  });

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  /** The message currently shown, or `null`. */
  readonly errorText = computed<string | null>(() => {
    const explicit = this.error();
    if (explicit) return explicit;
    const { invalid, touched, errors } = this.controlState();
    if (!invalid || !touched || !errors) return null;
    const [key, payload] = Object.entries(errors)[0];
    const message = this.errorMessages()[key] ?? this.defaultMessages[key] ?? DEFAULT_MESSAGES[key];
    if (typeof message === 'function') return message(payload, this.label());
    return message ?? (typeof payload === 'string' ? payload : 'This value is invalid.');
  });

  protected readonly describedBy = computed(() => {
    const ids = [this.hint() ? this.hintId : null, this.errorText() ? this.errorId : null];
    return ids.filter(Boolean).join(' ') || null;
  });

  private readonly controlRequired = signal(false);
  protected readonly isRequired = computed(() => this.required() || this.controlRequired());

  private onChange: (value: T) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngOnInit(): void {
    const control = this.ngControl?.control;
    if (!control) return;
    const sync = () => {
      this.controlState.set({
        invalid: control.invalid,
        touched: control.touched,
        errors: control.errors,
      });
      this.controlRequired.set(
        control.hasValidator(Validators.required) || control.hasValidator(Validators.requiredTrue),
      );
    };
    sync();
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(sync);
  }

  /** Extra built-in messages contributed by a subclass (e.g. for its own validators). */
  protected get defaultMessages(): AuErrorMessages {
    return {};
  }

  /** Called by subclasses when the user changes the value. */
  protected updateValue(value: T): void {
    this.value.set(value);
    this.onChange(value);
  }

  /** Called by subclasses when the control loses focus. */
  protected markTouched(): void {
    this.onTouchedFn();
  }

  writeValue(value: T): void {
    this.value.set(this.normalize(value));
  }

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  /** Coerces `null`/`undefined` written by the forms API into the control's empty value. */
  protected abstract normalize(value: T | null | undefined): T;
}
