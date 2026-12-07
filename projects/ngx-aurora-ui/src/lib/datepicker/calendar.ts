import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  LOCALE_ID,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
} from '@angular/core';
import { uniqueId } from '../core/id';
import {
  addDays,
  addMonths,
  clampDate,
  compareDays,
  isSameDay,
  isSameMonth,
  monthMatrix,
  startOfDay,
  startOfWeek,
  toIsoDate,
} from './date-utils';

/**
 * Month calendar following the WAI-ARIA APG "Date Picker Dialog" grid pattern.
 *
 * Keyboard: ←/→ day · ↑/↓ week · Home/End start/end of week ·
 * PageUp/PageDown month · Shift+PageUp/PageDown year · Enter/Space select.
 */
@Component({
  selector: 'au-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="au-cal__header">
      <button type="button" class="au-cal__nav" aria-label="Previous month" (click)="moveMonth(-1)">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 4L6 8l4 4" /></svg>
      </button>
      <h2 class="au-cal__title" [id]="titleId" aria-live="polite">{{ monthLabel() }}</h2>
      <button type="button" class="au-cal__nav" aria-label="Next month" (click)="moveMonth(1)">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
      </button>
    </div>
    <!-- Keyboard focus lives on the day buttons (roving tabindex); keydown bubbles up to the grid. -->
    <!-- eslint-disable-next-line @angular-eslint/template/interactive-supports-focus -->
    <table
      class="au-cal__grid"
      role="grid"
      [attr.aria-labelledby]="titleId"
      (keydown)="onKeydown($event)"
    >
      <thead>
        <tr>
          @for (day of weekdays(); track day.long) {
            <th scope="col" [attr.abbr]="day.long">
              <span aria-hidden="true">{{ day.short }}</span><span class="au-cal__sr">{{
                day.long
              }}</span>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (week of weeks(); track $index) {
          <tr>
            @for (day of week; track day.getTime()) {
              <td [attr.aria-selected]="isSameDay(day, value())">
                <button
                  type="button"
                  class="au-cal__day"
                  [class.au-cal__day--outside]="!isSameMonth(day, activeDate())"
                  [class.au-cal__day--today]="isSameDay(day, today)"
                  [class.au-cal__day--selected]="isSameDay(day, value())"
                  [attr.tabindex]="isSameDay(day, activeDate()) ? 0 : -1"
                  [attr.data-date]="toIsoDate(day)"
                  [attr.aria-label]="dayLabel(day)"
                  [attr.aria-current]="isSameDay(day, today) ? 'date' : null"
                  [attr.aria-disabled]="isDisabled(day) || null"
                  (click)="select(day)"
                >
                  {{ day.getDate() }}
                </button>
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    :host {
      display: inline-block;
      padding: var(--au-space-3);
      font-family: var(--au-font-family);
      font-size: var(--au-font-size-sm);
      color: var(--au-color-text);
    }
    .au-cal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-block-end: var(--au-space-2);
    }
    .au-cal__title {
      margin: 0;
      font-size: var(--au-font-size-md);
      font-weight: var(--au-font-weight-bold);
    }
    .au-cal__nav {
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: 0;
      border-radius: var(--au-radius-sm);
      background: none;
      color: inherit;
      cursor: pointer;
    }
    .au-cal__nav:hover {
      background: var(--au-color-surface-hover);
    }
    .au-cal__nav svg {
      width: 1rem;
      height: 1rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .au-cal__grid {
      border-collapse: collapse;
    }
    th {
      width: 2.25rem;
      padding-block-end: var(--au-space-1);
      font-weight: var(--au-font-weight-medium);
      color: var(--au-color-text-muted);
    }
    td {
      padding: 1px;
      text-align: center;
    }
    .au-cal__sr {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
    }
    .au-cal__day {
      width: 2.25rem;
      height: 2.25rem;
      padding: 0;
      border: 0;
      border-radius: var(--au-radius-full);
      background: none;
      color: inherit;
      font: inherit;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
    }
    .au-cal__day:hover:not([aria-disabled='true']) {
      background: var(--au-color-surface-hover);
    }
    .au-cal__day--outside {
      color: var(--au-color-text-muted);
    }
    .au-cal__day--today {
      box-shadow: inset 0 0 0 1.5px var(--au-color-border-strong);
      font-weight: var(--au-font-weight-bold);
    }
    .au-cal__day--selected,
    .au-cal__day--selected:hover:not([aria-disabled='true']) {
      background: var(--au-color-primary);
      color: var(--au-color-on-primary);
      font-weight: var(--au-font-weight-bold);
    }
    .au-cal__day[aria-disabled='true'] {
      opacity: 0.35;
      text-decoration: line-through;
      cursor: not-allowed;
    }
    .au-cal__nav:focus-visible,
    .au-cal__day:focus-visible {
      outline: none;
      box-shadow: var(--au-focus-ring);
    }
  `,
})
export class AuCalendar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly defaultLocale = inject(LOCALE_ID);

  /** Selected date. */
  readonly value = model<Date | null>(null);
  readonly min = input<Date | null>(null);
  readonly max = input<Date | null>(null);
  /** Return `false` to disable a date (e.g. weekends). */
  readonly dateFilter = input<(date: Date) => boolean>(() => true);
  /** 0 = Sunday … 6 = Saturday. */
  readonly firstDayOfWeek = input(0);
  readonly locale = input<string>();
  /** Emits after the user picks a date. */
  readonly selected = output<Date>();

  protected readonly today = startOfDay(new Date());
  protected readonly titleId = uniqueId('au-cal-title');

  /** The date that owns keyboard focus (roving tabindex). Follows `value` until the user navigates. */
  protected readonly activeDate = linkedSignal(() =>
    clampDate(this.value() ? startOfDay(this.value()!) : this.today, this.min(), this.max()),
  );

  private readonly resolvedLocale = computed(() => this.locale() ?? this.defaultLocale);

  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat(this.resolvedLocale(), { month: 'long', year: 'numeric' }).format(
      this.activeDate(),
    ),
  );

  protected readonly weekdays = computed(() => {
    const short = new Intl.DateTimeFormat(this.resolvedLocale(), { weekday: 'narrow' });
    const long = new Intl.DateTimeFormat(this.resolvedLocale(), { weekday: 'long' });
    const start = startOfWeek(this.today, this.firstDayOfWeek());
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { short: short.format(d), long: long.format(d) };
    });
  });

  protected readonly weeks = computed(() => monthMatrix(this.activeDate(), this.firstDayOfWeek()));

  private readonly dayFormatter = computed(
    () =>
      new Intl.DateTimeFormat(this.resolvedLocale(), {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
  );

  protected readonly isSameDay = isSameDay;
  protected readonly isSameMonth = isSameMonth;
  protected readonly toIsoDate = toIsoDate;

  protected dayLabel(day: Date): string {
    return this.dayFormatter().format(day);
  }

  isDisabled(day: Date): boolean {
    const min = this.min();
    const max = this.max();
    if (min && compareDays(day, min) < 0) return true;
    if (max && compareDays(day, max) > 0) return true;
    return !this.dateFilter()(day);
  }

  protected select(day: Date): void {
    if (this.isDisabled(day)) return;
    this.value.set(day);
    this.activeDate.set(day);
    this.selected.emit(day);
  }

  protected moveMonth(delta: number): void {
    this.activeDate.set(clampDate(addMonths(this.activeDate(), delta), this.min(), this.max()));
  }

  protected onKeydown(event: KeyboardEvent): void {
    const active = this.activeDate();
    let next: Date;
    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(active, -1);
        break;
      case 'ArrowRight':
        next = addDays(active, 1);
        break;
      case 'ArrowUp':
        next = addDays(active, -7);
        break;
      case 'ArrowDown':
        next = addDays(active, 7);
        break;
      case 'Home':
        next = startOfWeek(active, this.firstDayOfWeek());
        break;
      case 'End':
        next = addDays(startOfWeek(active, this.firstDayOfWeek()), 6);
        break;
      case 'PageUp':
        next = addMonths(active, event.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(active, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    this.activeDate.set(clampDate(next, this.min(), this.max()));
    this.focusActiveDay();
  }

  /** Moves DOM focus to the active day once it has rendered. */
  focusActiveDay(): void {
    afterNextRender(() => this.focusActiveDayNow(), { injector: this.injector });
  }

  /** Moves DOM focus to the active day immediately. The day must already be rendered. */
  focusActiveDayNow(): void {
    const iso = toIsoDate(this.activeDate());
    this.host.nativeElement.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)?.focus();
  }
}
