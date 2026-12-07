import { InjectionToken, makeEnvironmentProviders, EnvironmentProviders } from '@angular/core';

export type BcToastVariant = 'info' | 'success' | 'warning' | 'error';
export type BcToastPosition =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export interface BcToastAction {
  label: string;
  onClick: () => void;
}

export interface BcToastOptions {
  message: string;
  title?: string;
  variant?: BcToastVariant;
  /** Milliseconds before auto-dismiss. `0` keeps the toast until dismissed. */
  duration?: number;
  action?: BcToastAction;
  dismissible?: boolean;
}

export interface BcToast extends Required<Omit<BcToastOptions, 'title' | 'action'>> {
  id: number;
  title?: string;
  action?: BcToastAction;
}

export interface BcToastRef {
  readonly id: number;
  dismiss(): void;
}

export interface BcToastConfig {
  position: BcToastPosition;
  /** Default auto-dismiss time in ms. */
  duration: number;
  /** Oldest toasts are dropped when more than this are visible. */
  maxVisible: number;
}

export const BC_TOAST_DEFAULTS: BcToastConfig = {
  position: 'bottom-end',
  duration: 5000,
  maxVisible: 4,
};

export const BC_TOAST_CONFIG = new InjectionToken<BcToastConfig>('BC_TOAST_CONFIG', {
  providedIn: 'root',
  factory: () => BC_TOAST_DEFAULTS,
});

/** Configure toasts for the application: `providers: [provideAuToast({ position: 'top-end' })]`. */
export function provideAuToast(config: Partial<BcToastConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: BC_TOAST_CONFIG, useValue: { ...BC_TOAST_DEFAULTS, ...config } },
  ]);
}
