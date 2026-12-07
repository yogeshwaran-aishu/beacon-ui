import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { expectNoA11yViolations } from '../../testing/axe';
import { AuTextField } from './text-field';

@Component({
  imports: [AuTextField, ReactiveFormsModule],
  template: `
    <au-text-field
      label="Email"
      type="email"
      hint="We never share it."
      [formControl]="email"
      [errorMessages]="{ email: 'That does not look like an email.' }"
    />
  `,
})
class Host {
  email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
}

describe('AuTextField', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector('input') as HTMLInputElement;
    return { fixture, el, input, control: fixture.componentInstance.email };
  }

  it('associates the label and hint with the input', async () => {
    const { el, input } = await setup();
    const label = el.querySelector('label') as HTMLLabelElement;
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Email');
    const hint = el.querySelector('.au-field__hint') as HTMLElement;
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
  });

  it('detects Validators.required and marks the input required', async () => {
    const { input, el } = await setup();
    expect(input.required).toBe(true);
    expect(el.querySelector('.au-field__required')).not.toBeNull();
  });

  it('writes form values to the input and propagates typing back', async () => {
    const { fixture, input, control } = await setup();
    control.setValue('ada@example.com');
    await fixture.whenStable();
    expect(input.value).toBe('ada@example.com');

    input.value = 'grace@example.com';
    input.dispatchEvent(new Event('input'));
    expect(control.value).toBe('grace@example.com');
  });

  it('shows errors only after the control is touched', async () => {
    const { fixture, el, input } = await setup();
    expect(el.querySelector('.au-field__error')).toBeNull();

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    const error = el.querySelector('.au-field__error') as HTMLElement;
    expect(error.textContent).toContain('Email is required.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('uses custom error messages', async () => {
    const { fixture, el, input } = await setup();
    input.value = 'not-an-email';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(el.querySelector('.au-field__error')?.textContent).toContain(
      'That does not look like an email.',
    );
  });

  it('reflects the disabled state of the form control', async () => {
    const { fixture, input, control } = await setup();
    control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('has no accessibility violations, including the error state', async () => {
    const { fixture, input } = await setup();
    await expectNoA11yViolations(fixture.nativeElement);
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    await expectNoA11yViolations(fixture.nativeElement);
  });
});
