import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { BcCalendar } from './calendar';
import { BcDatePicker } from './date-picker';

const today = new Date();
const inDays = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);

@Component({
  selector: 'bc-story-booking',
  imports: [BcDatePicker, ReactiveFormsModule],
  template: `
    <div style="max-width:20rem; display:grid; gap:1rem">
      <bc-date-picker
        label="Appointment"
        hint="Weekdays only, within the next 60 days."
        [formControl]="date"
        [min]="min"
        [max]="max"
        [dateFilter]="weekdays"
      />
      <span style="color:var(--bc-color-text-muted)"
        >Form value: {{ date.value?.toDateString() ?? 'null' }} · valid: {{ date.valid }}</span
      >
    </div>
  `,
})
class BookingStory {
  date = new FormControl<Date | null>(null, Validators.required);
  min = today;
  max = inDays(60);
  weekdays = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6;
}

const meta: Meta<BcDatePicker> = {
  title: 'Components/Date picker',
  component: BcDatePicker,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Follows the WAI-ARIA APG *Date Picker Dialog* pattern. Type a date or open the calendar (button or **Alt + ↓**). ' +
          'In the calendar: arrows move by day/week, **Home/End** to week start/end, **PageUp/PageDown** by month ' +
          '(add **Shift** for year), **Enter** selects, **Esc** closes.',
      },
      story: { height: '26rem' },
    },
  },
};
export default meta;
type Story = StoryObj<BcDatePicker>;

export const Default: Story = {
  render: () => ({
    moduleMetadata: { imports: [BcDatePicker] },
    template: `<div style="max-width:20rem; min-height:24rem"><bc-date-picker label="Date of birth" /></div>`,
  }),
};

export const WithConstraints: Story = {
  name: 'Min / max / disabled dates (reactive form)',
  render: () => ({
    moduleMetadata: { imports: [BookingStory] },
    template: `<div style="min-height:24rem"><bc-story-booking /></div>`,
  }),
};

export const MondayFirst: Story = {
  name: 'Locale & first day of week',
  render: () => ({
    moduleMetadata: { imports: [BcDatePicker] },
    template: `<div style="max-width:20rem; min-height:24rem"><bc-date-picker label="Datum" locale="de-DE" [firstDayOfWeek]="1" /></div>`,
  }),
};

export const Calendar: StoryObj<BcCalendar> = {
  name: 'Calendar (standalone)',
  render: () => ({
    moduleMetadata: { imports: [BcCalendar] },
    template: `<bc-calendar style="border:1px solid var(--bc-color-border); border-radius:var(--bc-radius-lg)" />`,
  }),
};
