import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BcToast } from './toast.config';
// The service is only resolved at runtime (inside inject()), so this circular import is safe.
import { BcToastService } from './toast.service';

/**
 * Renders toasts in two live regions: `polite` for info/success and
 * `assertive` (role="alert") for warnings and errors. Created by
 * `BcToastService`; you never place it in a template yourself.
 */
@Component({
  selector: 'bc-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"bc-toasts bc-toasts--" + service.config.position',
  },
  template: `
    <div class="bc-toasts__region" role="status" aria-live="polite" aria-atomic="false">
      @for (toast of polite(); track toast.id) {
        <ng-container *ngTemplateOutlet="toastTpl; context: { $implicit: toast }" />
      }
    </div>
    <div class="bc-toasts__region" role="alert" aria-live="assertive" aria-atomic="false">
      @for (toast of assertive(); track toast.id) {
        <ng-container *ngTemplateOutlet="toastTpl; context: { $implicit: toast }" />
      }
    </div>

    <ng-template #toastTpl let-toast>
      <div
        [class]="'bc-toast bc-toast--' + toast.variant"
        [attr.data-toast-id]="toast.id"
        (mouseenter)="service.pause(toast.id)"
        (mouseleave)="service.resume(toast.id)"
        (focusin)="service.pause(toast.id)"
        (focusout)="service.resume(toast.id)"
      >
        <svg class="bc-toast__icon" viewBox="0 0 20 20" aria-hidden="true">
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
        <div class="bc-toast__body">
          <span class="bc-visually-hidden">{{ variantLabel(toast) }}:</span>
          @if (toast.title) {
            <strong class="bc-toast__title">{{ toast.title }}</strong>
          }
          <span class="bc-toast__message">{{ toast.message }}</span>
        </div>
        @if (toast.action; as action) {
          <button
            type="button"
            class="bc-toast__action"
            (click)="action.onClick(); service.dismiss(toast.id)"
          >
            {{ action.label }}
          </button>
        }
        @if (toast.dismissible) {
          <button
            type="button"
            class="bc-toast__close"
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
      z-index: var(--bc-z-toast);
      display: flex;
      flex-direction: column;
      gap: var(--bc-space-2);
      width: min(24rem, calc(100vw - 2 * var(--bc-space-4)));
      margin: var(--bc-space-4);
      pointer-events: none;
      font-family: var(--bc-font-family);
      font-size: var(--bc-font-size-md);
    }
    :host(.bc-toasts--top-start),
    :host(.bc-toasts--top-center),
    :host(.bc-toasts--top-end) {
      top: 0;
    }
    :host(.bc-toasts--bottom-start),
    :host(.bc-toasts--bottom-center),
    :host(.bc-toasts--bottom-end) {
      bottom: 0;
      flex-direction: column-reverse;
    }
    :host(.bc-toasts--top-start),
    :host(.bc-toasts--bottom-start) {
      left: 0;
    }
    :host(.bc-toasts--top-end),
    :host(.bc-toasts--bottom-end) {
      right: 0;
    }
    :host(.bc-toasts--top-center),
    :host(.bc-toasts--bottom-center) {
      left: 50%;
      transform: translateX(-50%);
      margin-inline: 0;
    }
    .bc-toasts__region {
      display: contents;
    }
    .bc-visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
    }
    .bc-toast {
      --_accent: var(--bc-color-info);
      display: flex;
      align-items: flex-start;
      gap: var(--bc-space-3);
      padding: var(--bc-space-3) var(--bc-space-3) var(--bc-space-3) var(--bc-space-4);
      border: 1px solid var(--bc-color-border);
      border-inline-start: 4px solid var(--_accent);
      border-radius: var(--bc-radius-md);
      background: var(--bc-color-surface);
      color: var(--bc-color-text);
      box-shadow: var(--bc-shadow-md);
      pointer-events: auto;
      animation: bc-toast-in var(--bc-duration-normal) var(--bc-easing);
    }
    .bc-toast--success {
      --_accent: var(--bc-color-success);
    }
    .bc-toast--warning {
      --_accent: var(--bc-color-warning);
    }
    .bc-toast--error {
      --_accent: var(--bc-color-danger);
    }
    .bc-toast__icon {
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
    .bc-toast__body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
      line-height: var(--bc-line-height);
    }
    .bc-toast__title {
      font-weight: var(--bc-font-weight-bold);
    }
    .bc-toast__action,
    .bc-toast__close {
      flex: none;
      border: 0;
      border-radius: var(--bc-radius-sm);
      background: none;
      color: var(--bc-color-primary);
      font: inherit;
      font-weight: var(--bc-font-weight-medium);
      cursor: pointer;
    }
    .bc-toast__action {
      padding: var(--bc-space-1) var(--bc-space-2);
    }
    .bc-toast__close {
      display: grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      padding: 0;
      color: var(--bc-color-text-muted);
    }
    .bc-toast__close svg {
      width: 0.875rem;
      height: 0.875rem;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
    }
    .bc-toast__action:hover,
    .bc-toast__close:hover {
      background: var(--bc-color-surface-hover);
    }
    .bc-toast__action:focus-visible,
    .bc-toast__close:focus-visible {
      outline: none;
      box-shadow: var(--bc-focus-ring);
    }
    @keyframes bc-toast-in {
      from {
        opacity: 0;
        transform: translateY(0.5rem);
      }
    }
  `,
})
export class BcToastContainer {
  protected readonly service = inject(BcToastService);

  protected readonly polite = computed(() =>
    this.service.toasts().filter((t) => t.variant === 'info' || t.variant === 'success'),
  );
  protected readonly assertive = computed(() =>
    this.service.toasts().filter((t) => t.variant === 'warning' || t.variant === 'error'),
  );

  protected variantLabel(toast: BcToast): string {
    return { info: 'Info', success: 'Success', warning: 'Warning', error: 'Error' }[toast.variant];
  }
}
