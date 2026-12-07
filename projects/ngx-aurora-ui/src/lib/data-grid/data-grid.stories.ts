import { Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { AuCellDef } from './cell-def';
import { AuDataGrid } from './data-grid';
import { AuColumn, AuSort } from './data-grid.types';
import { filterRows, sortRows } from './data-grid.utils';

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  status: 'Active' | 'On leave' | 'Offboarded';
  salary: number;
  startDate: Date;
}

const FIRST = [
  'Ada',
  'Grace',
  'Alan',
  'Katherine',
  'Linus',
  'Margaret',
  'Dennis',
  'Barbara',
  'Tim',
  'Radia',
  'Ken',
  'Frances',
  'Donald',
  'Hedy',
];
const LAST = [
  'Lovelace',
  'Hopper',
  'Turing',
  'Johnson',
  'Torvalds',
  'Hamilton',
  'Ritchie',
  'Liskov',
  'Berners-Lee',
  'Perlman',
  'Thompson',
  'Allen',
  'Knuth',
  'Lamarr',
];
const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Sales', 'Support'];
const STATUSES: Employee['status'][] = ['Active', 'Active', 'Active', 'On leave', 'Offboarded'];

/** Deterministic sample data so stories and visual tests are stable. */
const EMPLOYEES: Employee[] = Array.from({ length: 57 }, (_, i) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 5) % LAST.length];
  return {
    id: i + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '') + '@example.com',
    department: DEPARTMENTS[(i * 3) % DEPARTMENTS.length],
    status: STATUSES[(i * 7) % STATUSES.length],
    salary: 60000 + ((i * 7919) % 90) * 1000,
    startDate: new Date(2016 + (i % 9), (i * 4) % 12, 1 + ((i * 11) % 27)),
  };
});

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const COLUMNS: AuColumn<Employee>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'email', header: 'Email' },
  { key: 'department', header: 'Department', sortable: true },
  { key: 'status', header: 'Status', sortable: true },
  {
    key: 'salary',
    header: 'Salary',
    sortable: true,
    align: 'end',
    format: (v) => currency.format(v as number),
  },
  {
    key: 'startDate',
    header: 'Start date',
    sortable: true,
    align: 'end',
    format: (v) => (v as Date).toLocaleDateString('en-US', { dateStyle: 'medium' }),
  },
];

@Component({
  selector: 'au-story-grid',
  imports: [AuDataGrid, AuCellDef],
  template: `
    <au-data-grid
      caption="Employees"
      filterable
      selectionMode="multiple"
      [data]="employees"
      [columns]="columns"
      [trackBy]="byId"
      [rowLabel]="nameOf"
      [(selection)]="selection"
    >
      <ng-template auCell="status" let-value="value">
        <span class="status" [attr.data-status]="value">{{ value }}</span>
      </ng-template>
    </au-data-grid>
    <p style="margin-top:1rem">{{ selection().length }} selected</p>
  `,
  styles: `
    .status {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
      font-size: var(--au-font-size-sm);
      background: var(--au-color-success-subtle);
      color: var(--au-color-text);
      border: 1px solid var(--au-color-success);
    }
    .status[data-status='On leave'] {
      background: var(--au-color-warning-subtle);
      border-color: var(--au-color-warning);
    }
    .status[data-status='Offboarded'] {
      background: var(--au-color-surface-muted);
      border-color: var(--au-color-border-strong);
    }
  `,
})
class GridStory {
  employees = EMPLOYEES;
  columns = COLUMNS;
  selection = signal<Employee[]>([]);
  byId = (e: Employee) => e.id;
  nameOf = (e: Employee) => e.name;
}

/** Simulates an API: the grid only emits state, the "server" sorts, filters and pages. */
@Component({
  selector: 'au-story-server-grid',
  imports: [AuDataGrid],
  template: `
    <au-data-grid
      caption="Employees (server-side)"
      mode="server"
      filterable
      [data]="page()"
      [columns]="columns"
      [totalItems]="total()"
      [loading]="loading()"
      [trackBy]="byId"
      [(sort)]="sort"
      [(filter)]="filter"
      [(pageIndex)]="pageIndex"
      [(pageSize)]="pageSize"
    />
    <p style="margin-top:1rem; color:var(--au-color-text-muted)">Request: {{ request() }}</p>
  `,
})
class ServerGridStory {
  columns = COLUMNS;
  sort = signal<AuSort | null>(null);
  filter = signal('');
  pageIndex = signal(0);
  pageSize = signal(10);
  loading = signal(false);
  page = signal<Employee[]>([]);
  total = signal(0);
  byId = (e: Employee) => e.id;

  request = computed(
    () =>
      `GET /employees?q=${this.filter()}&sort=${this.sort()?.active ?? ''}:${this.sort()?.direction ?? ''}` +
      `&page=${this.pageIndex()}&size=${this.pageSize()}`,
  );

  constructor() {
    effect((onCleanup) => {
      const [q, sort, index, size] = [
        this.filter(),
        this.sort(),
        this.pageIndex(),
        this.pageSize(),
      ];
      this.loading.set(true);
      const timer = setTimeout(() => {
        const rows = sortRows(filterRows(EMPLOYEES, COLUMNS, q), COLUMNS, sort);
        this.total.set(rows.length);
        this.page.set(rows.slice(index * size, index * size + size));
        this.loading.set(false);
      }, 400);
      onCleanup(() => clearTimeout(timer));
    });
  }
}

const meta: Meta<AuDataGrid<Employee>> = {
  title: 'Components/Data grid',
  component: AuDataGrid,
  parameters: {
    docs: {
      description: {
        component:
          'Sorting, quick filter, pagination and selection on a semantic `<table>`. Every piece of state is a two-way ' +
          'binding, and `mode="server"` hands sorting, filtering and paging to your API.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<AuDataGrid<Employee>>;

export const Basic: Story = {
  render: (args) => ({
    props: { ...args, data: EMPLOYEES.slice(0, 8), columns: COLUMNS.slice(0, 4) },
    template: `<au-data-grid caption="Team" [data]="data" [columns]="columns" [paginated]="false" />`,
  }),
};

export const FullFeatured: Story = {
  name: 'Filter, sort, select, custom cells',
  render: () => ({ moduleMetadata: { imports: [GridStory] }, template: `<au-story-grid />` }),
};

export const ServerSide: Story = {
  name: 'Server-side mode',
  render: () => ({
    moduleMetadata: { imports: [ServerGridStory] },
    template: `<au-story-server-grid />`,
  }),
};

export const Empty: Story = {
  render: () => ({
    props: { columns: COLUMNS },
    template: `<au-data-grid caption="Employees" [data]="[]" [columns]="columns" emptyMessage="No employees yet. Invite your team to get started." />`,
  }),
};

export const Loading: Story = {
  render: () => ({
    props: { columns: COLUMNS },
    template: `<au-data-grid caption="Employees" [data]="[]" [columns]="columns" loading />`,
  }),
};
