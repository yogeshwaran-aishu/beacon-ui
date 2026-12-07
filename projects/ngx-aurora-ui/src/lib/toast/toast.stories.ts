import { Component, inject } from '@angular/core';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { AuButton } from '../button/button';
import { provideAuToast } from './toast.config';
import { AuToastService } from './toast.service';

@Component({
  selector: 'au-story-toasts',
  imports: [AuButton],
  template: `
    <div style="display:flex; gap:.75rem; flex-wrap:wrap">
      <button auButton variant="secondary" (click)="toast.info('A new version is available.')">
        Info
      </button>
      <button
        auButton
        variant="secondary"
        (click)="toast.success('Profile saved', { title: 'Done' })"
      >
        Success
      </button>
      <button auButton variant="secondary" (click)="toast.warning('Your trial ends in 3 days.')">
        Warning
      </button>
      <button auButton variant="secondary" (click)="error()">Error with action</button>
      <button auButton variant="ghost" (click)="toast.clear()">Clear all</button>
    </div>
  `,
})
class ToastStory {
  protected readonly toast = inject(AuToastService);

  error(): void {
    this.toast.error('The file could not be uploaded.', {
      title: 'Upload failed',
      action: { label: 'Retry', onClick: () => this.toast.info('Retrying…') },
    });
  }
}

const meta: Meta = {
  title: 'Components/Toast',
  decorators: [applicationConfig({ providers: [provideAuToast({ position: 'bottom-end' })] })],
  parameters: {
    docs: {
      description: {
        component:
          'Injected service; no markup required. Info/success use a polite live region, warnings/errors an assertive ' +
          '`role="alert"` region. Auto-dismiss pauses on hover and focus; errors stay until dismissed.',
      },
      story: { height: '18rem' },
    },
  },
};
export default meta;

export const Playground: StoryObj = {
  render: () => ({ moduleMetadata: { imports: [ToastStory] }, template: `<au-story-toasts />` }),
};
