export type AuSortDirection = 'asc' | 'desc';

export interface AuSort {
  /** `key` of the sorted column. */
  active: string;
  direction: AuSortDirection;
}

export type AuSelectionMode = 'none' | 'single' | 'multiple';

export interface AuColumn<T> {
  /** Unique column id. Also used to read `row[key]` when `value` is not given. */
  key: string;
  /** Header text. */
  header: string;
  /** Reads the cell value from a row. Used for display, sorting and filtering. */
  value?: (row: T) => unknown;
  /** Turns the value into display text. Ignored when an `auCell` template is given. */
  format?: (value: unknown, row: T) => string;
  sortable?: boolean;
  /** Include this column in the quick filter. Default `true`. */
  filterable?: boolean;
  align?: 'start' | 'center' | 'end';
  /** Any CSS width, e.g. `'8rem'` or `'20%'`. */
  width?: string;
}

/** Template context for custom cells declared with `<ng-template auCell="key">`. */
export interface AuCellContext<T> {
  $implicit: T;
  row: T;
  value: unknown;
}
