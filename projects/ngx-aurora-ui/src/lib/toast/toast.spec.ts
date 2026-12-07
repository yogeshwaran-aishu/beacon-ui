import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../testing/axe';
import { provideAuToast } from './toast.config';
import { AuToastService } from './toast.service';

describe('AuToastService', () => {
  let service: AuToastService;

  async function flush(ms = 60) {
    await new Promise((resolve) => setTimeout(resolve, ms));
    await TestBed.inject(ApplicationRef).whenStable();
  }

  const container = () => document.querySelector('au-toast-container') as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideAuToast({ duration: 1000, maxVisible: 3 })],
    });
    service = TestBed.inject(AuToastService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    vi.useRealTimers();
  });

  it('creates a container on first use and renders info toasts in a polite region', async () => {
    service.success('Profile saved', { title: 'Done' });
    await flush();
    const polite = container().querySelector('[role="status"]')!;
    expect(polite.getAttribute('aria-live')).toBe('polite');
    expect(polite.textContent).toContain('Profile saved');
    expect(polite.textContent).toContain('Success:');
  });

  it('renders errors in an assertive alert region and keeps them until dismissed', async () => {
    service.error('Upload failed');
    await flush();
    const alert = container().querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('Upload failed');
    expect(service.toasts()[0].duration).toBe(0);
  });

  it('auto-dismisses after the configured duration, pausing while hovered', async () => {
    service.info('warm-up'); // create the container with real timers
    await flush();
    service.clear();

    vi.useFakeTimers();
    const ref = service.info('Hello');
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(600);
    service.pause(ref.id);
    vi.advanceTimersByTime(5000);
    expect(service.toasts()).toHaveLength(1);

    service.resume(ref.id);
    vi.advanceTimersByTime(399);
    expect(service.toasts()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('dismisses via the close button and the action button', async () => {
    const onClick = vi.fn();
    service.info('One', { duration: 0 });
    service.info('Two', { duration: 0, action: { label: 'Undo', onClick } });
    await flush();

    container().querySelector<HTMLButtonElement>('[aria-label="Dismiss notification"]')!.click();
    expect(service.toasts().map((t) => t.message)).toEqual(['Two']);

    await flush(0);
    container().querySelector<HTMLButtonElement>('.au-toast__action')!.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(service.toasts()).toHaveLength(0);
  });

  it('drops the oldest toasts beyond maxVisible', async () => {
    for (const m of ['a', 'b', 'c', 'd']) service.info(m);
    await flush();
    expect(service.toasts().map((t) => t.message)).toEqual(['b', 'c', 'd']);
  });

  it('has no accessibility violations', async () => {
    service.success('Saved', { action: { label: 'View', onClick: () => undefined } });
    service.error('Failed');
    await flush();
    await expectNoA11yViolations(container(), ['region']);
  });
});
