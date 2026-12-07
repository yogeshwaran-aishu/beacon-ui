/** Small, dependency-free date helpers. All dates are local and time-less. */

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Adds months, clamping the day (Jan 31 + 1 month → Feb 28/29). */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function compareDays(a: Date, b: Date): number {
  return startOfDay(a).getTime() - startOfDay(b).getTime();
}

export function clampDate(date: Date, min?: Date | null, max?: Date | null): Date {
  if (min && compareDays(date, min) < 0) return startOfDay(min);
  if (max && compareDays(date, max) > 0) return startOfDay(max);
  return date;
}

export function startOfWeek(date: Date, firstDayOfWeek: number): Date {
  const diff = (date.getDay() - firstDayOfWeek + 7) % 7;
  return addDays(date, -diff);
}

/** `yyyy-mm-dd` in local time. */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses user input. Accepts ISO (`2026-12-07`) and anything `Date.parse`
 * understands for the current engine (e.g. `Dec 7, 2026`). Returns `null` for
 * empty input and `undefined` for unparseable input.
 */
export function parseDate(text: string): Date | null | undefined {
  const value = text.trim();
  if (!value) return null;
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (iso) {
    const [, y, m, d] = iso.map(Number);
    const date = new Date(y, m - 1, d);
    return date.getMonth() === m - 1 ? date : undefined;
  }
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? undefined : startOfDay(new Date(parsed));
}

/** Builds a 6×7 matrix of days for the month containing `month`. */
export function monthMatrix(month: Date, firstDayOfWeek: number): Date[][] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  let cursor = startOfWeek(first, firstDayOfWeek);
  const weeks: Date[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}
