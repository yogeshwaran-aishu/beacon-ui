import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { uniqueId } from '../core/id';

export type AuModalSize = 'sm' | 'md' | 'lg';

/**
 * Modal dialog built on the native `<dialog>` element and `showModal()`, which
 * gives us top-layer rendering, a real focus trap, `inert` background and Esc
 * handling from the browser rather than re-implementing them.
 *
 * ```html
 * <au-modal [(open)]="editing" heading="Edit profile">
 *   …form…
 *   <div auModalFooter>
 *     <button auButton variant="secondary" (click)="editing.set(false)">Cancel</button>
 *     <button auButton (click)="save()">Save</button>
 *   </div>
 * </au-modal>
 * ```
 */
@Component({
  selector: 'au-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Backdrop click is a pointer shortcut; the keyboard equivalent is Esc, handled natively by <dialog>. -->
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <dialog
      #dialog
      [class]="'au-modal au-modal--' + size()"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() ? descriptionId : null"
      (close)="onNativeClose()"
      (cancel)="onCancel($event)"
      (click)="onDialogClick($event)"
    >
      <div class="au-modal__panel">
        <header class="au-modal__header">
          <h2 class="au-modal__title" [id]="titleId">{{ heading() }}</h2>
          @if (dismissible()) {
            <button
              type="button"
              class="au-modal__close"
              [attr.aria-label]="closeLabel()"
              (click)="close()"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          }
        </header>
        @if (description()) {
          <p class="au-modal__description" [id]="descriptionId">{{ description() }}</p>
        }
        <div class="au-modal__body"><ng-content /></div>
        <div class="au-modal__footer"><ng-content select="[auModalFooter]" /></div>
      </div>
    </dialog>
  `,
  styles: `
    .au-modal {
      box-sizing: border-box;
      width: min(var(--_width), calc(100vw - 2 * var(--au-space-4)));
      max-height: calc(100dvh - 2 * var(--au-space-6));
      padding: 0;
      border: 1px solid var(--au-color-border);
      border-radius: var(--au-radius-lg);
      background: var(--au-color-surface);
      color: var(--au-color-text);
      box-shadow: var(--au-shadow-lg);
      font-family: var(--au-font-family);
      font-size: var(--au-font-size-md);
      line-height: var(--au-line-height);
    }
    .au-modal--sm {
      --_width: 24rem;
    }
    .au-modal--md {
      --_width: 34rem;
    }
    .au-modal--lg {
      --_width: 48rem;
    }
    .au-modal::backdrop {
      background: var(--au-color-backdrop);
    }
    .au-modal[open] {
      animation: au-modal-in var(--au-duration-normal) var(--au-easing);
    }
    .au-modal__panel {
      display: flex;
      flex-direction: column;
      gap: var(--au-space-3);
      padding: var(--au-space-5);
    }
    .au-modal__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--au-space-4);
    }
    .au-modal__title {
      margin: 0;
      font-size: var(--au-font-size-xl);
      font-weight: var(--au-font-weight-bold);
      line-height: 1.25;
    }
    .au-modal__description {
      margin: 0;
      color: var(--au-color-text-muted);
    }
    .au-modal__close {
      display: grid;
      place-items: center;
      flex: none;
      width: 2rem;
      height: 2rem;
      margin: calc(var(--au-space-1) * -1);
      padding: 0;
      border: 0;
      border-radius: var(--au-radius-sm);
      background: none;
      color: var(--au-color-text-muted);
      cursor: pointer;
    }
    .au-modal__close:hover {
      background: var(--au-color-surface-hover);
      color: var(--au-color-text);
    }
    .au-modal__close:focus-visible {
      outline: none;
      box-shadow: var(--au-focus-ring);
    }
    .au-modal__close svg {
      width: 1rem;
      height: 1rem;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
    }
    .au-modal__footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--au-space-2);
      margin-block-start: var(--au-space-2);
    }
    .au-modal__footer:empty {
      display: none;
    }
    :host ::ng-deep [auModalFooter] {
      display: contents;
    }
    @keyframes au-modal-in {
      from {
        opacity: 0;
        transform: translateY(0.5rem) scale(0.98);
      }
    }
  `,
})
export class AuModal {
  private readonly document = inject(DOCUMENT);

  /** Two-way bindable open state. */
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly size = input<AuModalSize>('md');
  /** When `false`, hides the close button and ignores Esc / backdrop clicks. Use for required decisions. */
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });
  readonly closeLabel = input('Close dialog');
  /** Emits once the dialog has closed, however it was closed. */
  readonly closed = output<void>();

  protected readonly titleId = uniqueId('au-modal-title');
  protected readonly descriptionId = `${this.titleId}-desc`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private returnFocusTo: HTMLElement | null = null;
  private shown = false;

  constructor() {
    // DOM work belongs after render: the <dialog> must exist before showModal().
    afterRenderEffect(() => {
      const open = this.open();
      const el = this.dialog().nativeElement;
      untracked(() => (open ? this.show(el) : this.hide(el)));
    });
  }

  close(): void {
    this.open.set(false);
  }

  protected onNativeClose(): void {
    if (!this.shown) return;
    this.shown = false;
    if (this.open()) this.open.set(false);
    this.closed.emit();
    this.returnFocusTo?.focus?.();
    this.returnFocusTo = null;
  }

  protected onCancel(event: Event): void {
    if (!this.dismissible()) event.preventDefault();
  }

  protected onDialogClick(event: MouseEvent): void {
    // Clicks on the ::backdrop are dispatched to the <dialog> itself; the panel fills the dialog box.
    if (
      event.target === this.dialog().nativeElement &&
      this.dismissible() &&
      this.closeOnBackdrop()
    )
      this.close();
  }

  private show(el: HTMLDialogElement): void {
    if (this.shown) return;
    this.shown = true;
    this.returnFocusTo = this.document.activeElement as HTMLElement | null;
    if (typeof el.showModal === 'function') el.showModal();
    else el.setAttribute('open', ''); // environments without <dialog> support (e.g. older jsdom)
  }

  private hide(el: HTMLDialogElement): void {
    if (!this.shown) return;
    if (typeof el.close === 'function') el.close();
    else el.removeAttribute('open');
    // `close` fires asynchronously in browsers; handle synchronously and let the event no-op.
    this.onNativeClose();
  }
}
