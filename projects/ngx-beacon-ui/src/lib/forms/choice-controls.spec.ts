import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { expectNoA11yViolations } from '../../testing/axe';
import { BcCheckbox } from './checkbox';
import { BcSelect, BcSelectOption } from './select';
import { BcSwitch } from './switch';

interface Plan {
  id: number;
  name: string;
}

@Component({
  imports: [BcCheckbox, BcSwitch, BcSelect, ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <bc-checkbox label="I accept the terms" formControlName="terms" />
      <bc-switch label="Email notifications" formControlName="notifications" hint="Weekly digest" />
      <bc-select
        label="Plan"
        placeholder="Choose a plan"
        formControlName="plan"
        [options]="plans"
        [compareWith]="byId"
      />
    </form>
    <bc-switch label="Standalone" [(value)]="standalone" />
  `,
})
class Host {
  plans: BcSelectOption<Plan>[] = [
    { value: { id: 1, name: 'Free' }, label: 'Free' },
    { value: { id: 2, name: 'Pro' }, label: 'Pro' },
    { value: { id: 3, name: 'Enterprise' }, label: 'Enterprise', disabled: true },
  ];
  form = new FormGroup({
    terms: new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue }),
    notifications: new FormControl(true, { nonNullable: true }),
    plan: new FormControl<Plan | null>({ id: 2, name: 'Pro' }),
  });
  standalone = signal(false);
  byId = (a: Plan | null, b: Plan | null) => a?.id === b?.id;
}

describe('Checkbox, Switch and Select', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    return { fixture, el, host: fixture.componentInstance };
  }

  it('checkbox syncs with the form and reports requiredTrue', async () => {
    const { fixture, el, host } = await setup();
    const checkbox = el.querySelector<HTMLInputElement>('bc-checkbox input')!;
    expect(checkbox.checked).toBe(false);

    checkbox.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(el.querySelector('bc-checkbox .bc-field__error')?.textContent).toContain(
      'must be checked',
    );

    checkbox.click();
    await fixture.whenStable();
    expect(host.form.value.terms).toBe(true);
    expect(el.querySelector('bc-checkbox .bc-field__error')).toBeNull();
  });

  it('switch exposes role="switch" with aria-checked', async () => {
    const { fixture, el, host } = await setup();
    const sw = el.querySelector<HTMLButtonElement>('bc-switch [role="switch"]')!;
    expect(sw.getAttribute('aria-checked')).toBe('true');

    sw.click();
    await fixture.whenStable();
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(host.form.value.notifications).toBe(false);
  });

  it('switch works standalone with [(value)]', async () => {
    const { fixture, el, host } = await setup();
    const sw = el.querySelectorAll<HTMLButtonElement>('[role="switch"]')[1];
    sw.click();
    await fixture.whenStable();
    expect(host.standalone()).toBe(true);
  });

  it('select supports object values with compareWith', async () => {
    const { fixture, el, host } = await setup();
    const select = el.querySelector<HTMLSelectElement>('bc-select select')!;
    expect(select.options[select.selectedIndex].textContent?.trim()).toBe('Pro');

    select.value = '0'; // index of "Free" (after the placeholder option)
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.form.value.plan).toEqual({ id: 1, name: 'Free' });

    host.form.controls.plan.setValue({ id: 2, name: 'Pro' });
    await fixture.whenStable();
    expect(select.options[select.selectedIndex].textContent?.trim()).toBe('Pro');
  });

  it('has no accessibility violations', async () => {
    const { fixture } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});
