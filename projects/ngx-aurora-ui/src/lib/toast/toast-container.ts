import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AuToast } from './toast.config';
// The service is only resolved at runtime (inside inject()), so this circular import is safe.
import { AuToastService } from './toast.service';

/**
 * Renders toasts in two live regions: `polite` for info/success and
 * `assertive` (role="alert") for warnings and errors. Created by
 * `AuToastService`; you never place it in a template yourself.
 */
@Component({
  selector: 'au-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"au-toasts au-toasts--" + service.config.position',
  },
  template: `
    <div class="au-toasts__region" role="status" aria-live="polite" aria-atomic="false">
      @for (toast of polite(); track toast.id) {
        <ng-container *ngTemplateOutlet="toastTpl; context: { $implicit: toast }" />
      }
    </div>
    <div class="au-toasts__region" role="alert" aria-live="assertive" aria-atomic="false">
      @for (toast of assertive(); track toast.id) {
        <ng-container *ngTemplateOutlet="toastTpl; context: { $implicit: toast }" />
      }
    </div>

    <ng-template #toastTpl let-toast>
      <div
        [class]="'au-toast au-toast--' + toast.variant"
        [attr.data-toast-id]="toast.id"
        (mouseenter)="service.pause(toast.id)"
        (mouseleave)="service.resume(toast.id)"
        (focusin)="service.pause(toast.id)"
        (focusout)="service.resume(toast.id)"
      >
        <svg class="au-toast__icon" viewBox="0 0 20 20" aria-hidden="true">
          @switch (toast.variant) {
            @case ('success') {
              <circle cx="10" cy="10" r="8" />
              <path d="M6.5 10.5l2.5 2.5 4.5-5" />
            }
            @case ('error') {
              <circle cx="10" cy="10" r="8" />
              <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" />
            }
            @case ('warning') {
              <path d="M10 2.5l8 14.5H2z" />
              <path d="M10 8v4M10 14.5v.01" />
            }
            @default {
              <circle cx="10" cy="10" r="8" />
              <path d="M10 9v5M10 6.5v.01" />
            }
          }
        </svg>
        <div class="au-toast__body">
          <span class="au-visually-hidden">{{ variantLabel(toast) }}:</span>
          @if (toast.title) {
            <strong class="au-toast__title">{{ toast.title }}</strong>
          }
          <span class="au-toast__message">{{ toast.message }}</span>
        </div>
        @if (toast.action; as action) {
          <button
            type="button"
            class="au-toast__action"
            (click)="action.onClick(); service.dismiss(toast.id)"
          >
            {{ action.label }}
          </button>
        }
        @if (toast.dismissible) {
          <button
            type="button"
            class="au-toast__close"
            aria-label="Dismiss notification"
            (click)="service.dismiss(toast.id)"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        }
      </div>
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
  styles: `
    :host {
      position: fixed;
      z-index: var(--au-z-toast);
      display: flex;
      flex-direction: column;
      gap: var(--au-space-2);
      width: min(24rem, calc(100vw - 2 * var(--au-space-4)));
      margin: var(--au-space-4);
      pointer-events: none;
      font-family: var(--au-font-family);
      font-size: var(--au-font-size-md);
    }
    :host(.au-toasts--top-start),
    :host(.au-toasts--top-center),
    :host(.au-toasts--top-end) {
      top: 0;
    }
    :host(.au-toasts--bottom-start),
    :host(.au-toasts--bottom-center),
    :host(.au-toasts--bottom-end) {
      bottom: 0;
      flex-direction: column-reverse;
    }
    :host(.au-toasts--top-start),
    :host(.au-toasts--bottom-start) {
      left: 0;
    }
    :host(.au-toasts--top-end),
    :host(.au-toasts--bottom-end) {
      right: 0;
    }
    :host(.au-toasts--top-center),
    :host(.au-toasts--bottom-center) {
      left: 50%;
      transform: translateX(-50%);
      margin-inline: 0;
    }
    .au-toasts__region {
      display: contents;
    }
    .au-visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }
    .au-toast {
      --_accent: var(--au-color-info);
      display: flex;
      align-items: flex-start;
      gap: var(--au-space-3);
      padding: var(--au-space-3) var(--au-space-3) var(--au-space-3) var(--au-space-4);
      border: 1px solid var(--au-color-border);
      border-inline-start: 4px solid var(--_accent);
      border-radius: var(--au-radius-md);
      background: var(--au-color-surface);
      color: var(--au-color-text);
      box-shadow: var(--au-shadow-md);
      pointer-events: auto;
      animation: au-toast-in var(--au-duration-normal) var(--au-easing);
    }
    .au-toast--success {
      --_accent: var(--au-color-success);
    }
    .au-toast--warning {
      --_accent: var(--au-color-warning);
    }
    .au-toast--error {
      --_accent: var(--au-color-danger);
    }
    .au-toast__icon {
      flex: none;
      width: 1.25rem;
      height: 1.25rem;
      margin-block-start: 1px;
      fill: none;
      stroke: var(--_accent);
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .au-toast__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      line-height: var(--au-line-height);
    }
    .au-toast__title {
      font-weight: var(--au-font-weight-bold);
    }
    .au-toast__action,
    .au-toast__close {
      flex: none;
      border: 0;
      border-radius: var(--au-radius-sm);
      background: none;
      color: var(--au-color-primary);
      font: inherit;
      font-weight: var(--au-font-weight-medium);
      cursor: pointer;
    }
    .au-toast__action {
      padding: var(--au-space-1) var(--au-space-2);
    }
    .au-toast__close {
      display: grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      padding: 0;
      color: var(--au-color-text-muted);
    }
    .au-toast__close svg {
      width: 0.875rem;
      height: 0.875rem;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
    }
    .au-toast__action:hover,
    .au-toast__close:hover {
      background: var(--au-color-surface-hover);
    }
    .au-toast__action:focus-visible,
    .au-toast__close:focus-visible {
      outline: none;
      box-shadow: var(--au-focus-ring);
    }
    @keyframes au-toast-in {
      from {
        opacity: 0;
        transform: translateY(0.5rem);
      }
    }
  `,
})
export class AuToastContainer {
  protected readonly service = inject(AuToastService);

  protected readonly polite = computed(() =>
    this.service.toasts().filter((t) => t.variant === 'info' || t.variant === 'success'),
  );
  protected readonly assertive = computed(() =>
    this.service.toasts().filter((t) => t.variant === 'warning' || t.variant === 'error'),
  );

  protected variantLabel(toast: AuToast): string {
    return { info: 'Info', success: 'Success', warning: 'Warning', error: 'Error' }[toast.variant];
  }
}
