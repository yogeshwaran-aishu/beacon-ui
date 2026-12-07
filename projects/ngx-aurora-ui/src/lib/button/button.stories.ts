import type { Meta, StoryObj } from '@storybook/angular-vite';
import { AuButton } from './button';

const meta: Meta<AuButton> = {
  title: 'Components/Button',
  component: AuButton,
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  args: { variant: 'primary', size: 'md', loading: false, iconOnly: false },
  render: (args) => ({
    props: args,
    template: `<button auButton [variant]="variant" [size]="size" [loading]="loading">Save changes</button>`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'Applied as an attribute to a native `<button>` or `<a>`, so it keeps native semantics, keyboard support and form submission.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<AuButton>;

export const Primary: Story = {};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display:flex; gap:.75rem; flex-wrap:wrap; align-items:center">
        <button auButton variant="primary">Primary</button>
        <button auButton variant="secondary">Secondary</button>
        <button auButton variant="ghost">Ghost</button>
        <button auButton variant="danger">Delete</button>
        <button auButton disabled>Disabled</button>
        <a auButton variant="secondary" href="#">Link button</a>
      </div>`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display:flex; gap:.75rem; align-items:center">
        <button auButton size="sm">Small</button>
        <button auButton size="md">Medium</button>
        <button auButton size="lg">Large</button>
      </div>`,
  }),
};

export const Loading: Story = { args: { loading: true } };

export const IconOnly: Story = {
  render: () => ({
    template: `
      <button auButton iconOnly variant="secondary" aria-label="Settings">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="8" cy="8" r="2.5" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" />
        </svg>
      </button>`,
  }),
};
