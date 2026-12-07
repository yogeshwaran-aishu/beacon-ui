import { Component, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { AuButton } from '../button/button';
import { AuTextField } from '../forms/text-field';
import { AuModal } from './modal';
import { AU_MODAL_DATA, AuModalRef, AuModalService } from './modal.service';

@Component({
  selector: 'au-story-declarative-modal',
  imports: [AuModal, AuButton, AuTextField],
  template: `
    <button auButton (click)="open.set(true)">Edit profile</button>
    <au-modal [(open)]="open" heading="Edit profile" description="Update how others see you.">
      <div style="display:grid; gap:1rem">
        <au-text-field label="Display name" [(value)]="name" />
        <au-text-field label="Job title" value="Engineer" />
      </div>
      <div auModalFooter>
        <button auButton variant="secondary" (click)="open.set(false)">Cancel</button>
        <button auButton (click)="open.set(false)">Save</button>
      </div>
    </au-modal>
  `,
})
class DeclarativeModalStory {
  open = signal(false);
  name = signal('Ada Lovelace');
}

@Component({
  selector: 'au-story-invite',
  imports: [AuButton, AuTextField],
  template: `
    <au-text-field label="Email" type="email" [(value)]="email" [hint]="'Invite to ' + data.team" />
    <div style="display:flex; justify-content:flex-end; gap:.5rem; margin-top:1.5rem">
      <button auButton variant="secondary" (click)="ref.close()">Cancel</button>
      <button auButton (click)="ref.close(email())">Send invite</button>
    </div>
  `,
})
class InviteDialog {
  protected readonly data = inject(AU_MODAL_DATA) as { team: string };
  protected readonly ref = inject<AuModalRef<string>>(AuModalRef);
  protected readonly email = signal('');
}

@Component({
  selector: 'au-story-service-modal',
  imports: [AuButton],
  template: `
    <div style="display:flex; gap:.75rem; flex-wrap:wrap">
      <button auButton (click)="invite()">Invite teammate</button>
      <button auButton variant="danger" (click)="remove()">Delete project</button>
    </div>
    <p style="color:var(--au-color-text-muted)">Last result: {{ result() }}</p>
  `,
})
class ServiceModalStory {
  private readonly modal = inject(AuModalService);
  result = signal('—');

  async invite(): Promise<void> {
    const ref = this.modal.open<InviteDialog, { team: string }, string>(InviteDialog, {
      heading: 'Invite a teammate',
      data: { team: 'Aurora' },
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

const meta: Meta<AuModal> = {
  title: 'Components/Modal',
  component: AuModal,
  parameters: {
    docs: {
      description: {
        component:
          'Built on native `<dialog>` + `showModal()`: top-layer, focus trap, inert background and Esc come from the ' +
          'browser. Use it declaratively with `[(open)]`, or from code with `AuModalService.open()` / `confirm()`.',
      },
      story: { height: '28rem' },
    },
  },
};
export default meta;

export const Declarative: StoryObj = {
  render: () => ({
    moduleMetadata: { imports: [DeclarativeModalStory] },
    template: `<au-story-declarative-modal />`,
  }),
};

export const FromService: StoryObj = {
  name: 'Service & confirm()',
  render: () => ({
    moduleMetadata: { imports: [ServiceModalStory] },
    template: `<au-story-service-modal />`,
  }),
};
