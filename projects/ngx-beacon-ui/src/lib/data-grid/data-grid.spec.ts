import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../testing/axe';
import { BcCellDef } from './cell-def';
import { BcDataGrid } from './data-grid';
import { BcColumn, BcSelectionMode, BcSort } from './data-grid.types';
import { compareValues, filterRows, sortRows } from './data-grid.utils';

interface Person {
  id: number;
  name: string;
  age: number | null;
  role: string;
}

const PEOPLE: Person[] = [
  { id: 1, name: 'Ada Lovelace', age: 36, role: 'Engineer' },
  { id: 2, name: 'Grace Hopper', age: 85, role: 'Admiral' },
  { id: 3, name: 'Alan Turing', age: 41, role: 'Engineer' },
  { id: 4, name: 'Katherine Johnson', age: null, role: 'Mathematician' },
  { id: 5, name: 'Linus Torvalds', age: 54, role: 'Engineer' },
];

const COLUMNS: BcColumn<Person>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'age', header: 'Age', sortable: true, align: 'end' },
  { key: 'role', header: 'Role' },
];

@Component({
  imports: [BcDataGrid, BcCellDef],
  template: `
    <bc-data-grid
      caption="Team"
      filterable
      [data]="data"
      [columns]="columns"
      [trackBy]="trackById"
      [selectionMode]="selectionMode()"
      [pageSize]="2"
      [(sort)]="sort"
      [(selection)]="selection"
    >
      <ng-template bcCell="role" let-value="value">
        <span class="role-badge">{{ value }}</span>
      </ng-template>
    </bc-data-grid>
  `,
})
class Host {
  data = PEOPLE;
  columns = COLUMNS;
  selectionMode = signal<BcSelectionMode>('multiple');
  sort = signal<BcSort | null>(null);
  selection = signal<Person[]>([]);
  trackById = (p: Person) => p.id;
}

describe('BcDataGrid', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const names = () =>
      Array.from(el.querySelectorAll('tbody tr')).map((tr) =>
        tr.querySelectorAll('td')[1]?.textContent?.trim(),
      );
    return { fixture, el, host: fixture.componentInstance, names };
  }

  it('renders a captioned table with the first page of rows', async () => {
    const { el, names } = await setup();
    expect(el.querySelector('caption')?.textContent?.trim()).toBe('Team');
    expect(names()).toEqual(['Ada Lovelace', 'Grace Hopper']);
    expect(el.querySelector('.bc-grid__range')?.textContent).toContain('1–2 of 5');
  });

  it('renders custom cell templates', async () => {
    const { el } = await setup();
    expect(el.querySelector('.role-badge')?.textContent).toBe('Engineer');
  });

  it('sorts via header buttons and exposes aria-sort', async () => {
    const { fixture, el, host, names } = await setup();
    const ageHeader = el.querySelectorAll('th')[2];
    const sortButton = ageHeader.querySelector('button')!;
    expect(ageHeader.getAttribute('aria-sort')).toBe('none');

    sortButton.click();
    await fixture.whenStable();
    expect(ageHeader.getAttribute('aria-sort')).toBe('ascending');
    expect(host.sort()).toEqual({ active: 'age', direction: 'asc' });
    expect(names()).toEqual(['Ada Lovelace', 'Alan Turing']);

    sortButton.click();
    await fixture.whenStable();
    expect(ageHeader.getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['Grace Hopper', 'Linus Torvalds']);

    sortButton.click();
    await fixture.whenStable();
    expect(host.sort()).toBeNull();
  });

  it('filters rows and announces the result count', async () => {
    const { fixture, el, names } = await setup();
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'engineer';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['Ada Lovelace', 'Alan Turing']);
    expect(el.querySelector('.bc-grid__range')?.textContent).toContain('of 3');
    expect(el.querySelector('[role="status"]')?.textContent).toContain('3 results');
  });

  it('shows the empty message when nothing matches', async () => {
    const { fixture, el } = await setup();
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('.bc-grid__message')?.textContent).toContain('No results found.');
  });

  it('paginates', async () => {
    const { fixture, el, names } = await setup();
    const next = el.querySelector<HTMLButtonElement>('button[aria-label="Next page"]')!;
    const last = el.querySelector<HTMLButtonElement>('button[aria-label="Last page"]')!;
    next.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Alan Turing', 'Katherine Johnson']);

    last.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Linus Torvalds']);
    expect(next.disabled).toBe(true);
  });

  it('selects rows and toggles all rows on the page', async () => {
    const { fixture, el, host } = await setup();
    const rowBoxes = () => el.querySelectorAll<HTMLInputElement>('tbody input[type="checkbox"]');
    const selectAll = el.querySelector<HTMLInputElement>('thead input[type="checkbox"]')!;

    rowBoxes()[0].click();
    await fixture.whenStable();
    expect(host.selection().map((p) => p.id)).toEqual([1]);
    expect(selectAll.indeterminate).toBe(true);
    expect(rowBoxes()[0].getAttribute('aria-label')).toBe('Select Ada Lovelace');

    selectAll.click();
    await fixture.whenStable();
    expect(host.selection().map((p) => p.id)).toEqual([1, 2]);
    expect(selectAll.checked).toBe(true);

    selectAll.click();
    await fixture.whenStable();
    expect(host.selection()).toEqual([]);
  });

  it('supports single selection with radios', async () => {
    const { fixture, el, host } = await setup();
    host.selectionMode.set('single');
    await fixture.whenStable();
    const radios = el.querySelectorAll<HTMLInputElement>('tbody input[type="radio"]');
    radios[1].click();
    await fixture.whenStable();
    expect(host.selection().map((p) => p.id)).toEqual([2]);
  });

  it('has no accessibility violations', async () => {
    const { fixture } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});

describe('data-grid utils', () => {
  it('sorts null values last in both directions', () => {
    const asc = sortRows(PEOPLE, COLUMNS, { active: 'age', direction: 'asc' }).map((p) => p.age);
    const desc = sortRows(PEOPLE, COLUMNS, { active: 'age', direction: 'desc' }).map((p) => p.age);
    expect(asc).toEqual([36, 41, 54, 85, null]);
    expect(desc).toEqual([85, 54, 41, 36, null]);
  });

  it('compares strings naturally', () => {
    expect(['item 10', 'item 2', 'Item 1'].sort(compareValues)).toEqual([
      'Item 1',
      'item 2',
      'item 10',
    ]);
  });

  it('filters across filterable columns only', () => {
    const cols: BcColumn<Person>[] = [COLUMNS[0], { ...COLUMNS[2], filterable: false }];
    expect(filterRows(PEOPLE, cols, 'engineer')).toHaveLength(0);
    expect(filterRows(PEOPLE, cols, 'grace')).toHaveLength(1);
  });
});
