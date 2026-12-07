import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChildren,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { uniqueId } from '../core/id';
import { AuCellDef } from './cell-def';
import { AuColumn, AuSelectionMode, AuSort } from './data-grid.types';
import { cellText, cellValue, filterRows, sortRows } from './data-grid.utils';

/**
 * Data table with sorting, quick filter, pagination and row selection.
 *
 * Built on a semantic `<table>` (not `role="grid"`): every interactive part is a
 * native button, checkbox or select, so it is fully keyboard and screen-reader
 * accessible without a custom focus model. See docs/adr/0002-data-grid-semantics.md.
 *
 * In `mode="server"` the grid stops sorting/filtering/paging itself and only
 * emits state changes (`sort`, `filter`, `pageIndex`, `pageSize` are all
 * two-way bindable) so you can fetch the right page from an API.
 */
@Component({
  selector: 'au-data-grid',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './data-grid.html',
  styleUrl: './data-grid.css',
})
export class AuDataGrid<T> {
  // ── Data ────────────────────────────────────────────────────────────────
  readonly data = input.required<readonly T[]>();
  readonly columns = input.required<readonly AuColumn<T>[]>();
  /** Accessible name of the table. Rendered as `<caption>`. */
  readonly caption = input.required<string>();
  /** Hide the caption visually (it stays available to assistive tech). */
  readonly hideCaption = input(false, { transform: booleanAttribute });
  /** Stable identity for rows, used for selection and DOM reuse. */
  readonly trackBy = input<(row: T) => unknown>((row) => row);
  /** Short text that identifies a row to screen readers, e.g. in "Select Ada Lovelace". */
  readonly rowLabel = input<((row: T) => string) | undefined>(undefined);

  // ── Behaviour ───────────────────────────────────────────────────────────
  readonly mode = input<'client' | 'server'>('client');
  /** Total number of rows on the server. Required in `server` mode for pagination. */
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly selectionMode = input<AuSelectionMode>('none');
  readonly filterable = input(false, { transform: booleanAttribute });
  readonly filterPlaceholder = input('Search…');
  readonly pageSizeOptions = input<number[]>([5, 10, 25, 50]);
  /** Set to `false` to show all rows. */
  readonly paginated = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input('No results found.');

  // ── Two-way state ───────────────────────────────────────────────────────
  readonly sort = model<AuSort | null>(null);
  readonly filter = model('');
  readonly pageIndex = model(0);
  readonly pageSize = model(10);
  readonly selection = model<T[]>([]);

  protected readonly cellDefs = contentChildren(AuCellDef);
  protected readonly id = uniqueId('au-grid');
  protected readonly captionId = `${this.id}-caption`;
  protected readonly status = signal('');

  protected readonly templates = computed(() => {
    const map = new Map<string, AuCellDef<T>>();
    for (const def of this.cellDefs()) map.set(def.column(), def as AuCellDef<T>);
    return map;
  });

  private readonly processed = computed(() => {
    if (this.mode() === 'server') return this.data();
    const filtered = filterRows(this.data(), this.columns(), this.filter());
    return sortRows(filtered, this.columns(), this.sort());
  });

  protected readonly total = computed(() =>
    this.mode() === 'server' ? this.totalItems() : this.processed().length,
  );

  protected readonly pageCount = computed(() =>
    this.paginated() ? Math.max(1, Math.ceil(this.total() / this.pageSize())) : 1,
  );

  /** Page index clamped to the available pages (e.g. after filtering). */
  protected readonly currentPage = computed(() => Math.min(this.pageIndex(), this.pageCount() - 1));

  protected readonly rows = computed(() => {
    const rows = this.processed();
    if (!this.paginated() || this.mode() === 'server') return rows;
    const start = this.currentPage() * this.pageSize();
    return rows.slice(start, start + this.pageSize());
  });

  protected readonly rangeLabel = computed(() => {
    const total = this.total();
    if (total === 0) return '0 of 0';
    if (!this.paginated()) return `${total} rows`;
    const start = this.currentPage() * this.pageSize() + 1;
    const end = Math.min(total, start + this.pageSize() - 1);
    return `${start}–${end} of ${total}`;
  });

  protected readonly columnCount = computed(
    () => this.columns().length + (this.selectionMode() === 'none' ? 0 : 1),
  );

  private readonly selectedKeys = computed(() => {
    const track = this.trackBy();
    return new Set(this.selection().map(track));
  });

  protected readonly pageSelection = computed<'none' | 'some' | 'all'>(() => {
    const rows = this.rows();
    if (rows.length === 0) return 'none';
    const count = rows.filter((r) => this.isSelected(r)).length;
    return count === 0 ? 'none' : count === rows.length ? 'all' : 'some';
  });

  // ── Template helpers ────────────────────────────────────────────────────
  protected readonly cellValue = cellValue;
  protected readonly cellText = cellText;

  protected rowName(row: T): string {
    const custom = this.rowLabel();
    if (custom) return custom(row);
    const first = this.columns()[0];
    return first ? cellText(row, first) : '';
  }

  protected ariaSort(column: AuColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!column.sortable) return null;
    const sort = this.sort();
    if (sort?.active !== column.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected isSelected(row: T): boolean {
    return this.selectedKeys().has(this.trackBy()(row));
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  /** Cycles a column through ascending → descending → unsorted. */
  toggleSort(column: AuColumn<T>): void {
    const current = this.sort();
    let next: AuSort | null;
    if (current?.active !== column.key) next = { active: column.key, direction: 'asc' };
    else if (current.direction === 'asc') next = { active: column.key, direction: 'desc' };
    else next = null;
    this.sort.set(next);
    this.pageIndex.set(0);
    this.status.set(
      next
        ? `Sorted by ${column.header}, ${next.direction === 'asc' ? 'ascending' : 'descending'}`
        : 'Sorting removed',
    );
  }

  protected onFilter(event: Event): void {
    this.filter.set((event.target as HTMLInputElement).value);
    this.pageIndex.set(0);
    if (this.mode() === 'client') {
      const count = this.total();
      this.status.set(`${count} ${count === 1 ? 'result' : 'results'}`);
    }
  }

  goToPage(index: number): void {
    const clamped = Math.max(0, Math.min(index, this.pageCount() - 1));
    this.pageIndex.set(clamped);
    this.status.set(`Page ${clamped + 1} of ${this.pageCount()}`);
  }

  protected onPageSize(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
    this.pageIndex.set(0);
  }

  toggleRow(row: T): void {
    if (this.selectionMode() === 'single') {
      this.selection.set(this.isSelected(row) ? [] : [row]);
      return;
    }
    const key = this.trackBy()(row);
    const track = this.trackBy();
    this.selection.set(
      this.isSelected(row)
        ? this.selection().filter((r) => track(r) !== key)
        : [...this.selection(), row],
    );
  }

  toggleAllOnPage(): void {
    const track = this.trackBy();
    const pageKeys = new Set(this.rows().map(track));
    const others = this.selection().filter((r) => !pageKeys.has(track(r)));
    this.selection.set(this.pageSelection() === 'all' ? others : [...others, ...this.rows()]);
  }
}
