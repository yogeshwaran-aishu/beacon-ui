import { InjectionToken, makeEnvironmentProviders, EnvironmentProviders } from '@angular/core';

export type AuToastVariant = 'info' | 'success' | 'warning' | 'error';
export type AuToastPosition =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export interface AuToastAction {
  label: string;
  onClick: () => void;
}

export interface AuToastOptions {
  message: string;
  title?: string;
  variant?: AuToastVariant;
  /** Milliseconds before auto-dismiss. `0` keeps the toast until dismissed. */
  duration?: number;
  action?: AuToastAction;
  dismissible?: boolean;
}

export interface AuToast extends Required<Omit<AuToastOptions, 'title' | 'action'>> {
  id: number;
  title?: string;
  action?: AuToastAction;
}

export interface AuToastRef {
  readonly id: number;
  dismiss(): void;
}

export interface AuToastConfig {
  position: AuToastPosition;
  /** Default auto-dismiss time in ms. */
  duration: number;
  /** Oldest toasts are dropped when more than this are visible. */
  maxVisible: number;
}

export const AU_TOAST_DEFAULTS: AuToastConfig = {
  position: 'bottom-end',
  duration: 5000,
  maxVisible: 4,
};

export const AU_TOAST_CONFIG = new InjectionToken<AuToastConfig>('AU_TOAST_CONFIG', {
  providedIn: 'root',
  factory: () => AU_TOAST_DEFAULTS,
});

/** Configure toasts for the application: `providers: [provideAuToast({ position: 'top-end' })]`. */
export function provideAuToast(config: Partial<AuToastConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AU_TOAST_CONFIG, useValue: { ...AU_TOAST_DEFAULTS, ...config } },
  ]);
}
