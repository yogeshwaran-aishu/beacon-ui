/*
 * Public API Surface of ngx-beacon-ui.
 * Anything not exported here is internal and may change without a major version bump.
 */

// Core
export * from './lib/core/theme.service';

// Button
export * from './lib/button/button';

// Form controls
export { BcControlBase, type BcErrorMessages } from './lib/forms/control-base';
export * from './lib/forms/text-field';
export * from './lib/forms/checkbox';
export * from './lib/forms/switch';
export * from './lib/forms/select';

// Data grid
export * from './lib/data-grid/data-grid.types';
export * from './lib/data-grid/cell-def';
export * from './lib/data-grid/data-grid';

// Date picker
export * from './lib/datepicker/calendar';
export * from './lib/datepicker/date-picker';
export { parseDate, toIsoDate } from './lib/datepicker/date-utils';

// Toast
export * from './lib/toast/toast.config';
export * from './lib/toast/toast.service';
export * from './lib/toast/toast-container';

// Modal
export * from './lib/modal/modal';
export {
  BC_MODAL_DATA,
  BcModalRef,
  BcModalService,
  BcConfirmDialog,
  type BcModalOptions,
  type BcConfirmOptions,
} from './lib/modal/modal.service';
