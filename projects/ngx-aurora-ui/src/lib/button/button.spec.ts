import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../testing/axe';
import { AuButton, AuButtonVariant } from './button';

@Component({
  imports: [AuButton],
  template: `
    <button auButton [variant]="variant()" [loading]="loading()" (click)="clicks = clicks + 1">
      Save
    </button>
    <a auButton variant="ghost" href="/docs">Docs</a>
    <button auButton iconOnly aria-label="Settings">⚙</button>
  `,
})
class Host {
  variant = signal<AuButtonVariant>('primary');
  loading = signal(false);
  clicks = 0;
}

describe('AuButton', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    return { fixture, button };
  }

  it('keeps native button semantics and applies variant classes', async () => {
    const { fixture, button } = await setup();
    expect(button.tagName).toBe('BUTTON');
    expect(button.classList).toContain('au-button--primary');

    fixture.componentInstance.variant.set('danger');
    await fixture.whenStable();
    expect(button.classList).toContain('au-button--danger');
    expect(button.classList).not.toContain('au-button--primary');
  });

  it('marks the button busy while loading', async () => {
    const { fixture, button } = await setup();
    expect(button.getAttribute('aria-busy')).toBeNull();

    fixture.componentInstance.loading.set(true);
    await fixture.whenStable();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.querySelector('.au-button__spinner')).not.toBeNull();
  });

  it('delivers clicks', async () => {
    const { fixture, button } = await setup();
    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });

  it('has no accessibility violations', async () => {
    const { fixture } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});
