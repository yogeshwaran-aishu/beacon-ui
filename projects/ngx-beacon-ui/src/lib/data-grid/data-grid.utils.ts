import { BcColumn, BcSort } from './data-grid.types';

export function cellValue<T>(row: T, column: BcColumn<T>): unknown {
  return column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
}

export function cellText<T>(row: T, column: BcColumn<T>): string {
  const value = cellValue(row, column);
  if (column.format) return column.format(value, row);
  if (value == null) return '';
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Compares two cell values. `null`/`undefined` always sort last. */
export function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

export function sortRows<T>(
  rows: readonly T[],
  columns: readonly BcColumn<T>[],
  sort: BcSort | null,
): T[] {
  const column = sort && columns.find((c) => c.key === sort.active);
  if (!sort || !column) return [...rows];
  const factor = sort.direction === 'asc' ? 1 : -1;
  // Array.prototype.sort is stable, so equal rows keep their original order.
  return [...rows].sort((a, b) => {
    const result = compareValues(cellValue(a, column), cellValue(b, column));
    // Keep nulls last regardless of direction.
    if (cellValue(a, column) == null || cellValue(b, column) == null) return result;
    return result * factor;
  });
}

export function filterRows<T>(
  rows: readonly T[],
  columns: readonly BcColumn<T>[],
  query: string,
): T[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [...rows];
  const searchable = columns.filter((c) => c.filterable !== false);
  return rows.filter((row) =>
    searchable.some((c) => cellText(row, c).toLocaleLowerCase().includes(needle)),
  );
}
