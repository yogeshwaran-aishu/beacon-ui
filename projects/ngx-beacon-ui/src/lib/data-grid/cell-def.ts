import { Directive, TemplateRef, inject, input } from '@angular/core';
import { BcCellContext } from './data-grid.types';

/**
 * Custom cell template for one column.
 *
 * ```html
 * <bc-data-grid [data]="users" [columns]="columns" caption="Users">
 *   <ng-template bcCell="status" let-row let-value="value">
 *     <span class="badge">{{ value }}</span>
 *   </ng-template>
 * </bc-data-grid>
 * ```
 */
@Directive({ selector: 'ng-template[bcCell]' })
export class BcCellDef<T = unknown> {
  /** `key` of the column this template renders. */
  readonly column = input.required<string>({ alias: 'bcCell' });
  readonly template = inject<TemplateRef<BcCellContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(_dir: BcCellDef<T>, _ctx: unknown): _ctx is BcCellContext<T> {
    return true;
  }
}
