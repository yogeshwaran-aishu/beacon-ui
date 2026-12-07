import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ValidationErrors, ValidatorFn } from '@angular/forms';
import { BcControlBase } from '../forms/control-base';
import { FIELD_STYLES } from '../forms/field-styles';
import { BcCalendar } from './calendar';
import { compareDays, parseDate, toIsoDate } from './date-utils';

/**
 * Text input with a calendar popup, following the WAI-ARIA APG "Date Picker
 * Dialog" pattern. Users can type a date or pick one; both paths are fully
 * keyboard accessible (Alt+↓ opens the calendar, Esc closes it).
 *
 * Registers `bcDateParse`, `bcDateMin` and `bcDateMax` validators on the bound
 * form control.
 */
@Component({
  selector: 'bc-date-picker',
  imports: [BcCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
  template: `
    <label class="bc-field__label" [for]="id">
      {{ label() }}
      @if (isRequired()) {
        <span class="bc-field__required" aria-hidden="true">*</span>
      }
    </label>
    <div class="bc-dp">
      <input
        class="bc-field__input bc-dp__input"
        autocomplete="off"
        [id]="id"
        [value]="text()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [required]="isRequired()"
        [attr.aria-invalid]="shownError() ? true : null"
        [attr.aria-describedby]="describedByWithFormat()"
        (input)="onType($event)"
        (change)="commitText()"
        (blur)="markTouched()"
        (keydown.alt.arrowdown)="open(); $event.preventDefault()"
      />
      <button
        #toggleButton
        type="button"
        class="bc-dp__toggle"
        aria-haspopup="dialog"
        [attr.aria-label]="toggleLabel()"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="isOpen() ? panelId : null"
        [disabled]="isDisabled()"
        (click)="isOpen() ? close() : open()"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
          <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
        </svg>
      </button>
      @if (isOpen()) {
        <div
          #panel
          class="bc-dp__panel"
          role="dialog"
          aria-modal="true"
          [id]="panelId"
          [attr.aria-label]="'Choose ' + label()"
          (keydown)="onPanelKeydown($event)"
        >
          <bc-calendar
            [value]="value()"
            [min]="min()"
            [max]="max()"
            [dateFilter]="dateFilter()"
            [firstDayOfWeek]="firstDayOfWeek()"
            [locale]="locale()"
            (selected)="onPick($event)"
          />
        </div>
      }
    </div>
    <div class="bc-field__hint" [id]="formatHintId">
      {{ hint() ? hint() + ' ' : '' }}Format: {{ placeholder() }}
    </div>
    @if (shownError(); as message) {
      <div class="bc-field__error" [id]="errorId">{{ message }}</div>
    }
  `,
  styles: [
    FIELD_STYLES,
    `
      .bc-dp {
        position: relative;
      }
      .bc-dp__input {
        padding-inline-end: calc(var(--bc-control-height-md));
      }
      .bc-dp__toggle {
        position: absolute;
        top: 50%;
        right: var(--bc-space-1);
        display: grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        padding: 0;
        border: 0;
        border-radius: var(--bc-radius-sm);
        background: none;
        color: var(--bc-color-text-muted);
        transform: translateY(-50%);
        cursor: pointer;
      }
      .bc-dp__toggle:hover:not(:disabled) {
        background: var(--bc-color-surface-hover);
        color: var(--bc-color-text);
      }
      .bc-dp__toggle:focus-visible {
        outline: none;
        box-shadow: var(--bc-focus-ring);
      }
      .bc-dp__toggle:disabled {
        cursor: not-allowed;
      }
      .bc-dp__toggle svg {
        width: 1.125rem;
        height: 1.125rem;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.4;
        stroke-linecap: round;
      }
      .bc-dp__panel {
        position: absolute;
        z-index: var(--bc-z-popover);
        top: calc(100% + var(--bc-space-1));
        left: 0;
        border: 1px solid var(--bc-color-border);
        border-radius: var(--bc-radius-lg);
        background: var(--bc-color-surface);
        box-shadow: var(--bc-shadow-lg);
      }
    `,
  ],
})
export class BcDatePicker extends BcControlBase<Date | null> implements OnInit {
  readonly value = model<Date | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  readonly dateFilter = input<(date: Date) => boolean>(() => true);
  readonly firstDayOfWeek = input(0);
  readonly locale = input<string>();
  /** Formats the selected date into the text box. Must round-trip through `parse`. */
  readonly format = input<(date: Date) => string>(toIsoDate);
  /** Parses typed text. Return `null` for empty, `undefined` for invalid. */
  readonly parse = input<(text: string) => Date | null | undefined>(parseDate);
  readonly placeholder = input('YYYY-MM-DD');

  protected readonly panelId = `${this.id}-panel`;
  protected readonly formatHintId = `${this.id}-format`;
  protected readonly isOpen = signal(false);
  private readonly parseFailed = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly calendar = viewChild(BcCalendar);

  /** Text in the input. Re-formats whenever the value changes. */
  protected readonly text = linkedSignal(() => {
    const value = this.value();
    return value ? this.format()(value) : '';
  });

  /** Errors detected by the picker itself (also exposed to forms as validators). */
  private readonly ownErrors = computed<ValidationErrors | null>(() => {
    if (this.parseFailed()) return { bcDateParse: true };
    const value = this.value();
    const min = this.min();
    const max = this.max();
    if (value && min && compareDays(value, min) < 0) return { bcDateMin: { min } };
    if (value && max && compareDays(value, max) > 0) return { bcDateMax: { max } };
    return null;
  });

  private readonly ownErrorText = computed(() => {
    const errors = this.ownErrors();
    if (!errors) return null;
    const key = Object.keys(errors)[0] as 'bcDateParse' | 'bcDateMin' | 'bcDateMax';
    return this.defaultMessages[key]();
  });

  /** With a form control, its (touched-aware) errors win; standalone, show our own immediately. */
  protected readonly shownError = computed(() => {
    const fromBase = this.errorText();
    if (fromBase) return fromBase;
    return this.ngControl ? null : this.ownErrorText();
  });

  protected readonly describedByWithFormat = computed(() =>
    [this.formatHintId, this.shownError() ? this.errorId : null].filter(Boolean).join(' '),
  );

  protected readonly toggleLabel = computed(() => {
    const value = this.value();
    return value ? `Change date, ${this.format()(value)} selected` : 'Choose date';
  });

  private readonly validator: ValidatorFn = () => this.ownErrors();

  override ngOnInit(): void {
    const control = this.ngControl?.control;
    if (control) {
      control.addValidators(this.validator);
      // Defer so the parent form finishes initialising before we re-validate.
      queueMicrotask(() => control.updateValueAndValidity({ emitEvent: true }));
    }
    super.ngOnInit();
  }

  protected override get defaultMessages(): Record<
    'bcDateParse' | 'bcDateMin' | 'bcDateMax',
    () => string
  > {
    return {
      bcDateParse: () => `Enter a date in the format ${this.placeholder()}.`,
      bcDateMin: () => `Choose a date on or after ${this.format()(this.min()!)}.`,
      bcDateMax: () => `Choose a date on or before ${this.format()(this.max()!)}.`,
    };
  }

  open(): void {
    if (this.isDisabled()) return;
    this.isOpen.set(true);
    // The calendar only exists after the next render; move focus into the dialog then.
    afterNextRender(() => this.calendar()?.focusActiveDayNow(), { injector: this.injector });
  }

  close(restoreFocus = true): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    if (restoreFocus) this.toggleButton().nativeElement.focus();
  }

  protected onType(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
  }

  protected commitText(): void {
    const parsed = this.parse()(this.text());
    this.parseFailed.set(parsed === undefined);
    this.updateValue(parsed ?? null);
  }

  protected onPick(date: Date): void {
    this.parseFailed.set(false);
    this.updateValue(date);
    this.markTouched();
    this.close();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    } else if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  protected onDocumentPointerDown(event: Event): void {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) this.close(false);
  }

  /** Keeps Tab / Shift+Tab inside the modal calendar dialog. */
  private trapFocus(event: KeyboardEvent): void {
    const panel = this.panel()?.nativeElement;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>('button:not([disabled])'),
    ).filter((el) => el.tabIndex >= 0);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = panel.ownerDocument.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  protected normalize(value: Date | null | undefined): Date | null {
    return value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;
  }
}
