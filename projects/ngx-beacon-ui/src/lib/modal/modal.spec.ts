import { ApplicationRef, Component, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../testing/axe';
import { BcModal } from './modal';
import { BC_MODAL_DATA, BcModalRef, BcModalService } from './modal.service';

@Component({
  imports: [BcModal],
  template: `
    <button id="opener" (click)="open.set(true)">Open</button>
    <bc-modal
      [(open)]="open"
      heading="Edit profile"
      description="Changes are saved immediately."
      (closed)="closedCount = closedCount + 1"
    >
      <p>Body content</p>
      <div bcModalFooter><button id="save" (click)="open.set(false)">Save</button></div>
    </bc-modal>
  `,
})
class Host {
  open = signal(false);
  closedCount = 0;
}

describe('BcModal', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog')!;
    return { fixture, el, dialog, host: fixture.componentInstance };
  }

  it('is closed by default and opens when [open] is true', async () => {
    const { fixture, dialog, host } = await setup();
    expect(dialog.hasAttribute('open')).toBe(false);
    host.open.set(true);
    await fixture.whenStable();
    expect(dialog.hasAttribute('open')).toBe(true);
  });

  it('is labelled by its heading and described by its description', async () => {
    const { dialog } = await setup();
    const heading = dialog.querySelector('h2')!;
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.textContent).toBe('Edit profile');
    const description = dialog.querySelector('.bc-modal__description')!;
    expect(dialog.getAttribute('aria-describedby')).toBe(description.id);
  });

  it('closes from the close button, emits closed and restores focus', async () => {
    const { fixture, el, dialog, host } = await setup();
    const opener = el.querySelector<HTMLButtonElement>('#opener')!;
    opener.focus();
    opener.click();
    await fixture.whenStable();

    dialog.querySelector<HTMLButtonElement>('.bc-modal__close')!.click();
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(host.closedCount).toBe(1);
    expect(document.activeElement).toBe(opener);
  });

  it('projects footer content', async () => {
    const { dialog } = await setup();
    expect(dialog.querySelector('.bc-modal__footer #save')).not.toBeNull();
  });

  it('has no accessibility violations when open', async () => {
    const { fixture, host } = await setup();
    host.open.set(true);
    await fixture.whenStable();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});

@Component({
  template: `
    <p>Rename {{ data.name }}?</p>
    <button id="ok" (click)="ref.close('renamed')">OK</button>
  `,
})
class RenameDialog {
  data = inject(BC_MODAL_DATA) as { name: string };
  ref = inject<BcModalRef<string>>(BcModalRef);
}

describe('BcModalService', () => {
  let service: BcModalService;
  const stable = () => TestBed.inject(ApplicationRef).whenStable();

  beforeEach(() => {
    service = TestBed.inject(BcModalService);
  });

  it('opens a component with injected data and resolves with the close result', async () => {
    const ref = service.open<RenameDialog, { name: string }, string>(RenameDialog, {
      heading: 'Rename',
      data: { name: 'report.pdf' },
    });
    await stable();

    const dialog = document.querySelector('bc-modal-host dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.textContent).toContain('Rename report.pdf?');

    dialog.querySelector<HTMLButtonElement>('#ok')!.click();
    await stable();
    await expect(ref.afterClosed).resolves.toBe('renamed');
    expect(document.querySelector('bc-modal-host')).toBeNull();
  });

  it('resolves undefined when dismissed', async () => {
    const ref = service.open(RenameDialog, { heading: 'Rename', data: { name: 'a' } });
    await stable();
    document.querySelector<HTMLButtonElement>('bc-modal-host .bc-modal__close')!.click();
    await stable();
    await expect(ref.afterClosed).resolves.toBeUndefined();
  });

  it('confirm() resolves true / false', async () => {
    const yes = service.confirm({
      heading: 'Delete file?',
      message: 'This cannot be undone.',
      danger: true,
    });
    await stable();
    const buttons = document.querySelectorAll<HTMLButtonElement>('bc-confirm-dialog button');
    expect(buttons[1].classList).toContain('bc-button--danger');
    await expectNoA11yViolations(document.querySelector('bc-modal-host')!);
    buttons[1].click();
    await stable();
    await expect(yes).resolves.toBe(true);

    const no = service.confirm({ heading: 'Leave?', message: 'Unsaved changes will be lost.' });
    await stable();
    document.querySelectorAll<HTMLButtonElement>('bc-confirm-dialog button')[0].click();
    await stable();
    await expect(no).resolves.toBe(false);
  });
});
