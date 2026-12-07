import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { BcButton } from '../button/button';
import { BcCheckbox } from './checkbox';
import { BcSelect, BcSelectOption } from './select';
import { BcSwitch } from './switch';
import { BcTextField } from './text-field';

@Component({
  selector: 'bc-story-signup-form',
  imports: [ReactiveFormsModule, JsonPipe, BcTextField, BcSelect, BcCheckbox, BcSwitch, BcButton],
  template: `
    <form
      [formGroup]="form"
      (ngSubmit)="submit()"
      style="display:grid; gap:1.25rem; max-width:24rem"
    >
      <bc-text-field label="Full name" formControlName="name" autocomplete="name" />
      <bc-text-field
        label="Email"
        type="email"
        formControlName="email"
        autocomplete="email"
        hint="We will send a confirmation link."
      />
      <bc-text-field
        label="Password"
        type="password"
        formControlName="password"
        autocomplete="new-password"
      />
      <bc-select
        label="Role"
        placeholder="Select a role"
        formControlName="role"
        [options]="roles"
      />
      <bc-switch label="Subscribe to product updates" formControlName="newsletter" />
      <bc-checkbox label="I agree to the terms of service" formControlName="terms" />
      <div><button bcButton type="submit">Create account</button></div>
      <pre style="font-size:.75rem; margin:0">{{ form.value | json }}</pre>
    </form>
  `,
})
class SignupFormStory {
  private readonly fb = inject(FormBuilder);
  roles: BcSelectOption[] = [
    { value: 'dev', label: 'Developer' },
    { value: 'design', label: 'Designer' },
    { value: 'pm', label: 'Product manager' },
  ];
  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: this.fb.control<string | null>(null, Validators.required),
    newsletter: [true],
    terms: [false, Validators.requiredTrue],
  });

  submit(): void {
    this.form.markAllAsTouched();
  }
}

const meta: Meta = {
  title: 'Components/Form controls',
  parameters: {
    docs: {
      description: {
        component:
          'All controls implement `ControlValueAccessor`, read validity from the bound `NgControl` and render accessible, ' +
          'touched-aware error messages. They also work standalone through `[(value)]`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

export const SignupForm: Story = {
  name: 'Reactive form (submit to see errors)',
  render: () => ({
    moduleMetadata: { imports: [SignupFormStory] },
    template: `<bc-story-signup-form />`,
  }),
};

export const TextField: StoryObj<BcTextField> = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [BcTextField] },
    template: `<div style="max-width:20rem"><bc-text-field [label]="label" [hint]="hint" [error]="error" [placeholder]="placeholder" [disabled]="disabled" [required]="required" /></div>`,
  }),
  args: {
    label: 'Username',
    hint: 'Letters and numbers only.',
    placeholder: 'ada_lovelace',
    error: '',
    disabled: false,
    required: false,
  },
};

export const TextFieldError: StoryObj<BcTextField> = {
  name: 'Text field with error',
  ...TextField,
  args: { ...TextField.args, error: 'That username is already taken.' },
};

export const Checkbox: Story = {
  render: () => ({
    moduleMetadata: { imports: [BcCheckbox] },
    template: `
      <div style="display:grid; gap:.75rem">
        <bc-checkbox label="Unchecked" />
        <bc-checkbox label="Checked" [value]="true" />
        <bc-checkbox label="Indeterminate" indeterminate />
        <bc-checkbox label="Disabled" disabled />
        <bc-checkbox label="With hint" hint="Supporting text sits under the label." />
      </div>`,
  }),
};

export const Switch: Story = {
  render: () => ({
    moduleMetadata: { imports: [BcSwitch] },
    template: `
      <div style="display:grid; gap:.75rem">
        <bc-switch label="Wi-Fi" [value]="true" />
        <bc-switch label="Bluetooth" />
        <bc-switch label="Airplane mode (disabled)" disabled />
      </div>`,
  }),
};

export const Select: Story = {
  render: () => ({
    moduleMetadata: { imports: [BcSelect] },
    props: {
      options: [
        { value: 'in', label: 'India' },
        { value: 'de', label: 'Germany' },
        { value: 'us', label: 'United States' },
        { value: 'aq', label: 'Antarctica', disabled: true },
      ],
    },
    template: `<div style="max-width:20rem"><bc-select label="Country" placeholder="Choose a country" [options]="options" hint="Used for tax calculation." /></div>`,
  }),
};
