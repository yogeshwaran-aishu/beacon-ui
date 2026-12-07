import { Directive, TemplateRef, inject, input } from '@angular/core';
import { AuCellContext } from './data-grid.types';

/**
 * Custom cell template for one column.
 *
 * ```html
 * <au-data-grid [data]="users" [columns]="columns" caption="Users">
 *   <ng-template auCell="status" let-row let-value="value">
 *     <span class="badge">{{ value }}</span>
 *   </ng-template>
 * </au-data-grid>
 * ```
 */
@Directive({ selector: 'ng-template[auCell]' })
export class AuCellDef<T = unknown> {
  /** `key` of the column this template renders. */
  readonly column = input.required<string>({ alias: 'auCell' });
  readonly template = inject<TemplateRef<AuCellContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(_dir: AuCellDef<T>, _ctx: unknown): _ctx is AuCellContext<T> {
    return true;
  }
}
