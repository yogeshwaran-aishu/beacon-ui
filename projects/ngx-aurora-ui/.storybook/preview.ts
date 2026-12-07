import type { Decorator, Preview } from '@storybook/angular-vite';
import '../src/styles/aurora.css';
import './preview.css';

/** Applies the toolbar's theme to <html data-au-theme>, exactly like AuThemeService does in an app. */
const withTheme: Decorator = (story, context) => {
  document.documentElement.setAttribute('data-au-theme', context.globals['theme'] ?? 'light');
  return story();
};

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true, matchers: { date: /Date$/i } },
    // Fail the a11y panel (and the CI test-runner) on any axe violation, including colour contrast.
    a11y: { test: 'error' },
    options: {
      storySort: { order: ['Introduction', 'Theming', 'Components'] },
    },
  },
};

export default preview;
