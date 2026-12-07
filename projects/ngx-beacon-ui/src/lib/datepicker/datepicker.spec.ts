import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { expectNoA11yViolations } from '../../testing/axe';
import { BcCalendar } from './calendar';
import { BcDatePicker } from './date-picker';
import { addMonths, monthMatrix, parseDate, toIsoDate } from './date-utils';

describe('date utils', () => {
  it('clamps the day when adding months', () => {
    expect(toIsoDate(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-02-28');
    expect(toIsoDate(addMonths(new Date(2028, 0, 31), 1))).toBe('2028-02-29');
  });

  it('parses ISO dates and rejects impossible ones', () => {
    expect(toIsoDate(parseDate('2026-12-07')!)).toBe('2026-12-07');
    expect(parseDate('2026-02-30')).toBeUndefined();
    expect(parseDate('not a date')).toBeUndefined();
    expect(parseDate('  ')).toBeNull();
  });

  it('builds a 6-week matrix starting on the configured weekday', () => {
    const weeks = monthMatrix(new Date(2026, 11, 1), 1);
    expect(weeks).toHaveLength(6);
    expect(weeks[0][0].getDay()).toBe(1);
  });
});

@Component({
  imports: [BcCalendar],
  template: `<bc-calendar [(value)]="value" [min]="min" (selected)="picked = $event" />`,
})
class CalendarHost {
  value = signal<Date | null>(new Date(2026, 11, 15));
  min = new Date(2026, 11, 10);
  picked: Date | null = null;
}

describe('BcCalendar', () => {
  async function setup() {
    const fixture = TestBed.createComponent(CalendarHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const focusable = () => el.querySelector<HTMLButtonElement>('.bc-cal__day[tabindex="0"]')!;
    return { fixture, el, focusable, host: fixture.componentInstance };
  }

  it('renders the month as a labelled grid with one tabbable day', async () => {
    const { el, focusable } = await setup();
    const grid = el.querySelector('[role="grid"]')!;
    const title = el.querySelector('.bc-cal__title')!;
    expect(grid.getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.textContent).toContain('December 2026');
    expect(el.querySelectorAll('.bc-cal__day[tabindex="0"]')).toHaveLength(1);
    expect(focusable().dataset['date']).toBe('2026-12-15');
  });

  it('moves focus with the arrow keys and PageDown', async () => {
    const { fixture, el, focusable } = await setup();
    const grid = el.querySelector('[role="grid"]')!;
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await fixture.whenStable();
    expect(focusable().dataset['date']).toBe('2026-12-16');
    expect(document.activeElement).toBe(focusable());

    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await fixture.whenStable();
    expect(focusable().dataset['date']).toBe('2026-12-23');

    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    await fixture.whenStable();
    expect(focusable().dataset['date']).toBe('2027-01-23');
    expect(el.querySelector('.bc-cal__title')?.textContent).toContain('January 2027');
  });

  it('does not move before min', async () => {
    const { fixture, el, focusable } = await setup();
    const grid = el.querySelector('[role="grid"]')!;
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    await fixture.whenStable();
    expect(focusable().dataset['date']).toBe('2026-12-10');
  });

  it('selects a day on click and ignores disabled days', async () => {
    const { fixture, el, host } = await setup();
    el.querySelector<HTMLButtonElement>('[data-date="2026-12-05"]')!.click();
    expect(host.picked).toBeNull();
    expect(el.querySelector('[data-date="2026-12-05"]')?.getAttribute('aria-disabled')).toBe(
      'true',
    );

    el.querySelector<HTMLButtonElement>('[data-date="2026-12-20"]')!.click();
    await fixture.whenStable();
    expect(toIsoDate(host.value()!)).toBe('2026-12-20');
    expect(toIsoDate(host.picked!)).toBe('2026-12-20');
  });

  it('has no accessibility violations', async () => {
    const { fixture } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});

@Component({
  imports: [BcDatePicker, ReactiveFormsModule],
  template: `<bc-date-picker label="Start date" [formControl]="date" [min]="min" />`,
})
class PickerHost {
  date = new FormControl<Date | null>(null);
  min = new Date(2026, 0, 1);
}

describe('BcDatePicker', () => {
  async function setup() {
    const fixture = TestBed.createComponent(PickerHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('input')!;
    const toggle = el.querySelector<HTMLButtonElement>('.bc-dp__toggle')!;
    return { fixture, el, input, toggle, control: fixture.componentInstance.date };
  }

  function type(input: HTMLInputElement, text: string) {
    input.value = text;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('blur'));
  }

  it('parses typed dates into the form control', async () => {
    const { input, control } = await setup();
    type(input, '2026-03-14');
    expect(toIsoDate(control.value!)).toBe('2026-03-14');
    expect(control.valid).toBe(true);
  });

  it('reports unparseable input as a validation error', async () => {
    const { fixture, el, input, control } = await setup();
    type(input, 'soon');
    await fixture.whenStable();
    expect(control.hasError('bcDateParse')).toBe(true);
    expect(el.querySelector('.bc-field__error')?.textContent).toContain('YYYY-MM-DD');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('validates min', async () => {
    const { fixture, el, input, control } = await setup();
    type(input, '2025-12-31');
    await fixture.whenStable();
    expect(control.hasError('bcDateMin')).toBe(true);
    expect(el.querySelector('.bc-field__error')?.textContent).toContain('on or after 2026-01-01');
  });

  it('formats values written by the form', async () => {
    const { fixture, input, control } = await setup();
    control.setValue(new Date(2026, 6, 4));
    await fixture.whenStable();
    expect(input.value).toBe('2026-07-04');
  });

  it('opens a modal calendar dialog, picks a date and restores focus', async () => {
    const { fixture, el, toggle, control } = await setup();
    control.setValue(new Date(2026, 6, 4));
    await fixture.whenStable();

    toggle.click();
    await fixture.whenStable();
    const dialog = el.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    // Focus moves into the dialog, onto the selected day.
    expect((document.activeElement as HTMLElement).dataset['date']).toBe('2026-07-04');

    dialog.querySelector<HTMLButtonElement>('[data-date="2026-07-09"]')!.click();
    await fixture.whenStable();
    expect(toIsoDate(control.value!)).toBe('2026-07-09');
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('closes on Escape', async () => {
    const { fixture, el, toggle } = await setup();
    toggle.click();
    await fixture.whenStable();
    el.querySelector('[role="dialog"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await fixture.whenStable();
    expect(el.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(toggle);
  });

  it('has no accessibility violations (closed and open)', async () => {
    const { fixture, toggle } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
    toggle.click();
    await fixture.whenStable();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});
