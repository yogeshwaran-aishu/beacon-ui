import { NgComponentOutlet } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  Injector,
  Type,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { BcButton } from '../button/button';
import { BcModal, BcModalSize } from './modal';

/** Data passed to a component opened with `BcModalService.open()`. */
export const BC_MODAL_DATA = new InjectionToken<unknown>('BC_MODAL_DATA');

export interface BcModalOptions<D = unknown> {
  heading: string;
  description?: string;
  data?: D;
  size?: BcModalSize;
  dismissible?: boolean;
  closeOnBackdrop?: boolean;
}

/** Handle to a programmatically opened modal. Inject it inside the content component to close with a result. */
export class BcModalRef<R = unknown> {
  private result: R | undefined;
  private resolve!: (result: R | undefined) => void;
  /** Resolves with the result passed to `close()`, or `undefined` if dismissed. */
  readonly afterClosed = new Promise<R | undefined>((resolve) => (this.resolve = resolve));

  constructor(private readonly requestClose: () => void) {}

  close(result?: R): void {
    this.result = result;
    this.requestClose();
  }

  /** @internal */
  _notifyClosed(): void {
    this.resolve(this.result);
  }
}

@Component({
  selector: 'bc-modal-host',
  imports: [BcModal, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <bc-modal
      [(open)]="open"
      [heading]="options().heading"
      [description]="options().description"
      [size]="options().size ?? 'md'"
      [dismissible]="options().dismissible ?? true"
      [closeOnBackdrop]="options().closeOnBackdrop ?? true"
      (closed)="onClosed()"
    >
      <ng-container *ngComponentOutlet="component(); injector: contentInjector()" />
    </bc-modal>
  `,
})
export class BcModalHost {
  readonly open = signal(false);
  readonly component = signal<Type<unknown> | null>(null);
  readonly options = signal<BcModalOptions>({ heading: '' });
  readonly contentInjector = signal<Injector | undefined>(undefined);
  onClosed: () => void = () => undefined;
}

export interface BcConfirmOptions {
  heading: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Style the confirm button as destructive. */
  danger?: boolean;
}

@Component({
  selector: 'bc-confirm-dialog',
  imports: [BcButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="bc-confirm__message">{{ data.message }}</p>
    <div class="bc-confirm__actions">
      <button bcButton variant="secondary" (click)="ref.close(false)">
        {{ data.cancelLabel ?? 'Cancel' }}
      </button>
      <button bcButton [variant]="data.danger ? 'danger' : 'primary'" (click)="ref.close(true)">
        {{ data.confirmLabel ?? 'Confirm' }}
      </button>
    </div>
  `,
  styles: `
    .bc-confirm__message {
      margin: 0;
    }
    .bc-confirm__actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--bc-space-2);
      margin-block-start: var(--bc-space-5);
    }
  `,
})
export class BcConfirmDialog {
  protected readonly data = inject(BC_MODAL_DATA) as BcConfirmOptions;
  protected readonly ref = inject<BcModalRef<boolean>>(BcModalRef);
}

/**
 * Opens modals from code.
 *
 * ```ts
 * const ref = modal.open(EditUserComponent, { heading: 'Edit user', data: user });
 * const updated = await ref.afterClosed;
 *
 * if (await modal.confirm({ heading: 'Delete file?', message: 'This cannot be undone.', danger: true })) …
 * ```
 */
@Injectable({ providedIn: 'root' })
export class BcModalService {
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  open<C, D = unknown, R = unknown>(component: Type<C>, options: BcModalOptions<D>): BcModalRef<R> {
    const host = createComponent(BcModalHost, { environmentInjector: this.environmentInjector });
    const ref = new BcModalRef<R>(() => host.instance.open.set(false));

    host.instance.component.set(component);
    host.instance.options.set(options as BcModalOptions);
    host.instance.contentInjector.set(
      Injector.create({
        parent: this.injector,
        providers: [
          { provide: BC_MODAL_DATA, useValue: options.data },
          { provide: BcModalRef, useValue: ref },
        ],
      }),
    );
    host.instance.onClosed = () => {
      ref._notifyClosed();
      this.appRef.detachView(host.hostView);
      host.destroy();
    };

    this.appRef.attachView(host.hostView);
    this.document.body.appendChild(host.location.nativeElement);
    host.instance.open.set(true);
    return ref;
  }

  /** Shows a confirmation dialog. Resolves `true` only when the user confirms. */
  async confirm(options: BcConfirmOptions): Promise<boolean> {
    const ref = this.open<BcConfirmDialog, BcConfirmOptions, boolean>(BcConfirmDialog, {
      heading: options.heading,
      size: 'sm',
      data: options,
    });
    return (await ref.afterClosed) === true;
  }
}
