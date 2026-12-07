import {
  ApplicationRef,
  ComponentRef,
  DOCUMENT,
  EnvironmentInjector,
  Injectable,
  OnDestroy,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { BC_TOAST_CONFIG, BcToast, BcToastOptions, BcToastRef } from './toast.config';
import { BcToastContainer } from './toast-container';

interface Timer {
  handle: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
}

/**
 * Shows transient notifications. The container is created on first use and
 * attached to `document.body`, so no template markup is needed.
 *
 * ```ts
 * const toast = inject(BcToastService);
 * toast.success('Profile saved');
 * toast.error('Upload failed', { action: { label: 'Retry', onClick: retry } });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class BcToastService implements OnDestroy {
  readonly config = inject(BC_TOAST_CONFIG);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);

  private readonly _toasts = signal<BcToast[]>([]);
  /** Currently visible toasts, oldest first. */
  readonly toasts = this._toasts.asReadonly();

  private container: ComponentRef<BcToastContainer> | null = null;
  private readonly timers = new Map<number, Timer>();
  private nextId = 0;
  /** Toasts queued while a freshly created container's live regions settle. */
  private pending: BcToast[] | null = null;

  show(options: BcToastOptions): BcToastRef {
    const toast: BcToast = {
      id: ++this.nextId,
      variant: 'info',
      duration: this.config.duration,
      dismissible: true,
      ...options,
    };
    this.ensureContainer();
    if (this.pending) this.pending.push(toast);
    else this.add(toast);
    return { id: toast.id, dismiss: () => this.dismiss(toast.id) };
  }

  info(message: string, options: Partial<BcToastOptions> = {}): BcToastRef {
    return this.show({ ...options, message, variant: 'info' });
  }

  success(message: string, options: Partial<BcToastOptions> = {}): BcToastRef {
    return this.show({ ...options, message, variant: 'success' });
  }

  warning(message: string, options: Partial<BcToastOptions> = {}): BcToastRef {
    return this.show({ ...options, message, variant: 'warning' });
  }

  error(message: string, options: Partial<BcToastOptions> = {}): BcToastRef {
    // Errors stay until dismissed by default: users may need time to read them.
    return this.show({ duration: 0, ...options, message, variant: 'error' });
  }

  dismiss(id: number): void {
    if (this.pending) this.pending = this.pending.filter((t) => t.id !== id);
    this.clearTimer(id);
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  clear(): void {
    if (this.pending) this.pending = [];
    for (const id of this.timers.keys()) this.clearTimer(id);
    this._toasts.set([]);
  }

  /** Pauses auto-dismiss (on hover / focus) so users are not interrupted mid-read. */
  pause(id: number): void {
    const timer = this.timers.get(id);
    if (!timer?.handle) return;
    clearTimeout(timer.handle);
    timer.handle = null;
    timer.remaining -= Date.now() - timer.startedAt;
  }

  resume(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || timer.handle) return;
    timer.startedAt = Date.now();
    timer.handle = setTimeout(() => this.dismiss(id), Math.max(0, timer.remaining));
  }

  ngOnDestroy(): void {
    this.clear();
    this.container?.destroy();
    this.container = null;
  }

  private add(toast: BcToast): void {
    const max = this.config.maxVisible;
    const next = [...this._toasts(), toast];
    for (const dropped of next.slice(0, Math.max(0, next.length - max)))
      this.clearTimer(dropped.id);
    this._toasts.set(next.slice(-max));
    if (toast.duration > 0) {
      this.timers.set(toast.id, { handle: null, remaining: toast.duration, startedAt: 0 });
      this.resume(toast.id);
    }
  }

  private clearTimer(id: number): void {
    const timer = this.timers.get(id);
    if (timer?.handle) clearTimeout(timer.handle);
    this.timers.delete(id);
  }

  private ensureContainer(): void {
    if (this.container || !this.document.body) return;
    this.container = createComponent(BcToastContainer, { environmentInjector: this.injector });
    this.appRef.attachView(this.container.hostView);
    this.document.body.appendChild(this.container.location.nativeElement);
    // A live region must be in the DOM *before* content is added or screen
    // readers may not announce it, so queue toasts for one tick, in order.
    this.pending = [];
    setTimeout(() => {
      const queued = this.pending ?? [];
      this.pending = null;
      for (const toast of queued) this.add(toast);
    }, 50);
  }
}
