import { Component, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { BcButton } from '../button/button';
import { BcTextField } from '../forms/text-field';
import { BcModal } from './modal';
import { BC_MODAL_DATA, BcModalRef, BcModalService } from './modal.service';

@Component({
  selector: 'bc-story-declarative-modal',
  imports: [BcModal, BcButton, BcTextField],
  template: `
    <button bcButton (click)="open.set(true)">Edit profile</button>
    <bc-modal [(open)]="open" heading="Edit profile" description="Update how others see you.">
      <div style="display:grid; gap:1rem">
        <bc-text-field label="Display name" [(value)]="name" />
        <bc-text-field label="Job title" value="Engineer" />
      </div>
      <div bcModalFooter>
        <button bcButton variant="secondary" (click)="open.set(false)">Cancel</button>
        <button bcButton (click)="open.set(false)">Save</button>
      </div>
    </bc-modal>
  `,
})
class DeclarativeModalStory {
  open = signal(false);
  name = signal('Ada Lovelace');
}

@Component({
  selector: 'bc-story-invite',
  imports: [BcButton, BcTextField],
  template: `
    <bc-text-field label="Email" type="email" [(value)]="email" [hint]="'Invite to ' + data.team" />
    <div style="display:flex; justify-content:flex-end; gap:.5rem; margin-top:1.5rem">
      <button bcButton variant="secondary" (click)="ref.close()">Cancel</button>
      <button bcButton (click)="ref.close(email())">Send invite</button>
    </div>
  `,
})
class InviteDialog {
  protected readonly data = inject(BC_MODAL_DATA) as { team: string };
  protected readonly ref = inject<BcModalRef<string>>(BcModalRef);
  protected readonly email = signal('');
}

@Component({
  selector: 'bc-story-service-modal',
  imports: [BcButton],
  template: `
    <div style="display:flex; gap:.75rem; flex-wrap:wrap">
      <button bcButton (click)="invite()">Invite teammate</button>
      <button bcButton variant="danger" (click)="remove()">Delete project</button>
    </div>
    <p style="color:var(--bc-color-text-muted)">Last result: {{ result() }}</p>
  `,
})
class ServiceModalStory {
  private readonly modal = inject(BcModalService);
  result = signal('—');

  async invite(): Promise<void> {
    const ref = this.modal.open<InviteDialog, { team: string }, string>(InviteDialog, {
      heading: 'Invite a teammate',
      data: { team: 'Beacon' },
    });
    this.result.set((await ref.afterClosed) ?? 'dismissed');
  }

  async remove(): Promise<void> {
    const confirmed = await this.modal.confirm({
      heading: 'Delete project?',
      message: 'All boards and files will be permanently removed. This cannot be undone.',
      confirmLabel: 'Delete project',
      danger: true,
    });
    this.result.set(confirmed ? 'deleted' : 'kept');
  }
}

const meta: Meta<BcModal> = {
  title: 'Components/Modal',
  component: BcModal,
  parameters: {
    docs: {
      description: {
        component:
          'Built on native `<dialog>` + `showModal()`: top-layer, focus trap, inert background and Esc come from the ' +
          'browser. Use it declaratively with `[(open)]`, or from code with `BcModalService.open()` / `confirm()`.',
      },
      story: { height: '28rem' },
    },
  },
};
export default meta;

export const Declarative: StoryObj = {
  render: () => ({
    moduleMetadata: { imports: [DeclarativeModalStory] },
    template: `<bc-story-declarative-modal />`,
  }),
};

export const FromService: StoryObj = {
  name: 'Service & confirm()',
  render: () => ({
    moduleMetadata: { imports: [ServiceModalStory] },
    template: `<bc-story-service-modal />`,
  }),
};
