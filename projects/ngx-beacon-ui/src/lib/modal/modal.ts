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

export type BcModalSize = 'sm' | 'md' | 'lg';

/**
 * Modal dialog built on the native `<dialog>` element and `showModal()`, which
 * gives us top-layer rendering, a real focus trap, `inert` background and Esc
 * handling from the browser rather than re-implementing them.
 *
 * ```html
 * <bc-modal [(open)]="editing" heading="Edit profile">
 *   …form…
 *   <div bcModalFooter>
 *     <button bcButton variant="secondary" (click)="editing.set(false)">Cancel</button>
 *     <button bcButton (click)="save()">Save</button>
 *   </div>
 * </bc-modal>
 * ```
 */
@Component({
  selector: 'bc-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Backdrop click is a pointer shortcut; the keyboard equivalent is Esc, handled natively by <dialog>. -->
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <dialog
      #dialog
      [class]="'bc-modal bc-modal--' + size()"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() ? descriptionId : null"
      (close)="onNativeClose()"
      (cancel)="onCancel($event)"
      (click)="onDialogClick($event)"
    >
      <div class="bc-modal__panel">
        <header class="bc-modal__header">
          <h2 class="bc-modal__title" [id]="titleId">{{ heading() }}</h2>
          @if (dismissible()) {
            <button
              type="button"
              class="bc-modal__close"
              [attr.aria-label]="closeLabel()"
              (click)="close()"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          }
        </header>
        @if (description()) {
          <p class="bc-modal__description" [id]="descriptionId">{{ description() }}</p>
        }
        <div class="bc-modal__body"><ng-content /></div>
        <div class="bc-modal__footer"><ng-content select="[bcModalFooter]" /></div>
      </div>
    </dialog>
  `,
  styles: `
    .bc-modal {
      box-sizing: border-box;
      width: min(var(--_width), calc(100vw - 2 * var(--bc-space-4)));
      max-height: calc(100dvh - 2 * var(--bc-space-6));
      padding: 0;
      border: 1px solid var(--bc-color-border);
      border-radius: var(--bc-radius-lg);
      background: var(--bc-color-surface);
      color: var(--bc-color-text);
      box-shadow: var(--bc-shadow-lg);
      font-family: var(--bc-font-family);
      font-size: var(--bc-font-size-md);
      line-height: var(--bc-line-height);
    }
    .bc-modal--sm {
      --_width: 24rem;
    }
    .bc-modal--md {
      --_width: 34rem;
    }
    .bc-modal--lg {
      --_width: 48rem;
    }
    .bc-modal::backdrop {
      background: var(--bc-color-backdrop);
    }
    .bc-modal[open] {
      animation: bc-modal-in var(--bc-duration-normal) var(--bc-easing);
    }
    .bc-modal__panel {
      display: flex;
      flex-direction: column;
      gap: var(--bc-space-3);
      padding: var(--bc-space-5);
    }
    .bc-modal__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--bc-space-4);
    }
    .bc-modal__title {
      margin: 0;
      font-size: var(--bc-font-size-xl);
      font-weight: var(--bc-font-weight-bold);
      line-height: 1.25;
    }
    .bc-modal__description {
      margin: 0;
      color: var(--bc-color-text-muted);
    }
    .bc-modal__close {
      display: grid;
      place-items: center;
      flex: none;
      width: 2rem;
      height: 2rem;
      margin: calc(var(--bc-space-1) * -1);
      padding: 0;
      border: 0;
      border-radius: var(--bc-radius-sm);
      background: none;
      color: var(--bc-color-text-muted);
      cursor: pointer;
    }
    .bc-modal__close:hover {
      background: var(--bc-color-surface-hover);
      color: var(--bc-color-text);
    }
    .bc-modal__close:focus-visible {
      outline: none;
      box-shadow: var(--bc-focus-ring);
    }
    .bc-modal__close svg {
      width: 1rem;
      height: 1rem;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
    }
    .bc-modal__footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--bc-space-2);
      margin-block-start: var(--bc-space-2);
    }
    .bc-modal__footer:empty {
      display: none;
    }
    :host ::ng-deep [bcModalFooter] {
      display: contents;
    }
    @keyframes bc-modal-in {
      from {
        opacity: 0;
        transform: translateY(0.5rem) scale(0.98);
      }
    }
  `,
})
export class BcModal {
  private readonly document = inject(DOCUMENT);

  /** Two-way bindable open state. */
  readonly open = model(false);
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly size = input<BcModalSize>('md');
  /** When `false`, hides the close button and ignores Esc / backdrop clicks. Use for required decisions. */
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly closeOnBackdrop = input(true, { transform: booleanAttribute });
  readonly closeLabel = input('Close dialog');
  /** Emits once the dialog has closed, however it was closed. */
  readonly closed = output<void>();

  protected readonly titleId = uniqueId('bc-modal-title');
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
