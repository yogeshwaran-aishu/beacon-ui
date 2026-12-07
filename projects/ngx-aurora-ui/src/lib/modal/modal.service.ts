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
import { AuButton } from '../button/button';
import { AuModal, AuModalSize } from './modal';

/** Data passed to a component opened with `AuModalService.open()`. */
export const AU_MODAL_DATA = new InjectionToken<unknown>('AU_MODAL_DATA');

export interface AuModalOptions<D = unknown> {
  heading: string;
  description?: string;
  data?: D;
  size?: AuModalSize;
  dismissible?: boolean;
  closeOnBackdrop?: boolean;
}

/** Handle to a programmatically opened modal. Inject it inside the content component to close with a result. */
export class AuModalRef<R = unknown> {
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
  selector: 'au-modal-host',
  imports: [AuModal, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <au-modal
      [(open)]="open"
      [heading]="options().heading"
      [description]="options().description"
      [size]="options().size ?? 'md'"
      [dismissible]="options().dismissible ?? true"
      [closeOnBackdrop]="options().closeOnBackdrop ?? true"
      (closed)="onClosed()"
    >
      <ng-container *ngComponentOutlet="component(); injector: contentInjector()" />
    </au-modal>
  `,
})
export class AuModalHost {
  readonly open = signal(false);
  readonly component = signal<Type<unknown> | null>(null);
  readonly options = signal<AuModalOptions>({ heading: '' });
  readonly contentInjector = signal<Injector | undefined>(undefined);
  onClosed: () => void = () => undefined;
}

export interface AuConfirmOptions {
  heading: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Style the confirm button as destructive. */
  danger?: boolean;
}

@Component({
  selector: 'au-confirm-dialog',
  imports: [AuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="au-confirm__message">{{ data.message }}</p>
    <div class="au-confirm__actions">
      <button auButton variant="secondary" (click)="ref.close(false)">
        {{ data.cancelLabel ?? 'Cancel' }}
      </button>
      <button auButton [variant]="data.danger ? 'danger' : 'primary'" (click)="ref.close(true)">
        {{ data.confirmLabel ?? 'Confirm' }}
      </button>
    </div>
  `,
  styles: `
    .au-confirm__message {
      margin: 0;
    }
    .au-confirm__actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--au-space-2);
      margin-block-start: var(--au-space-5);
    }
  `,
})
export class AuConfirmDialog {
  protected readonly data = inject(AU_MODAL_DATA) as AuConfirmOptions;
  protected readonly ref = inject<AuModalRef<boolean>>(AuModalRef);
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
export class AuModalService {
  private readonly appRef = inject(ApplicationRef);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  open<C, D = unknown, R = unknown>(component: Type<C>, options: AuModalOptions<D>): AuModalRef<R> {
    const host = createComponent(AuModalHost, { environmentInjector: this.environmentInjector });
    const ref = new AuModalRef<R>(() => host.instance.open.set(false));

    host.instance.component.set(component);
    host.instance.options.set(options as AuModalOptions);
    host.instance.contentInjector.set(
      Injector.create({
        parent: this.injector,
        providers: [
          { provide: AU_MODAL_DATA, useValue: options.data },
          { provide: AuModalRef, useValue: ref },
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
  async confirm(options: AuConfirmOptions): Promise<boolean> {
    const ref = this.open<AuConfirmDialog, AuConfirmOptions, boolean>(AuConfirmDialog, {
      heading: options.heading,
      size: 'sm',
      data: options,
    });
    return (await ref.afterClosed) === true;
  }
}
