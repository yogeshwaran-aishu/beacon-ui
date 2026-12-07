# ngx-aurora-ui

Accessible, themeable Angular components built on signals: a **data grid**, **date picker**, **toast**, **modal**, **form controls** and **button**.

- Angular 22, standalone components, `OnPush`, zoneless-ready
- WCAG 2.2 AA: native elements, WAI-ARIA APG patterns, axe-tested
- Theming with CSS custom properties, including light, dark and system modes
- Docs and live examples: https://OWNER.github.io/aurora-ui/

## Install

```bash
npm install ngx-aurora-ui
```

Add the design tokens to your global styles:

```css
@import 'ngx-aurora-ui/styles/aurora.css';
```

## Use

```ts
import { AuButton, AuDataGrid, AuDatePicker, AuTextField } from 'ngx-aurora-ui';

@Component({
  imports: [AuButton, AuTextField, AuDatePicker, AuDataGrid, ReactiveFormsModule],
  template: `
    <au-text-field label="Email" type="email" [formControl]="email" />
    <au-date-picker label="Start date" [formControl]="start" [min]="today" />
    <button auButton (click)="save()">Save</button>
  `,
})
export class Example {}
```

```ts
// Programmatic UI
inject(AuToastService).success('Saved');
const confirmed = await inject(AuModalService).confirm({
  heading: 'Delete?',
  message: 'This cannot be undone.',
  danger: true,
});
```

## Peer dependencies

`@angular/core`, `@angular/common`, `@angular/forms` ^22, and `rxjs` ^7.4.

## License

MIT
