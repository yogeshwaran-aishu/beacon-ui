# ngx-beacon-ui

Accessible, themeable Angular components built on signals: a **data grid**, **date picker**, **toast**, **modal**, **form controls** and **button**.

- Angular 22, standalone components, `OnPush`, zoneless-ready
- WCAG 2.2 AA: native elements, WAI-ARIA APG patterns, axe-tested
- Theming with CSS custom properties, including light, dark and system modes
- Docs and live examples: https://yogeshwaran-aishu.github.io/beacon-ui/

## Install

```bash
npm install ngx-beacon-ui
```

Add the design tokens to your global styles:

```css
@import 'ngx-beacon-ui/styles/beacon.css';
```

## Use

```ts
import { BcButton, BcDataGrid, BcDatePicker, BcTextField } from 'ngx-beacon-ui';

@Component({
  imports: [BcButton, BcTextField, BcDatePicker, BcDataGrid, ReactiveFormsModule],
  template: `
    <bc-text-field label="Email" type="email" [formControl]="email" />
    <bc-date-picker label="Start date" [formControl]="start" [min]="today" />
    <button bcButton (click)="save()">Save</button>
  `,
})
export class Example {}
```

```ts
// Programmatic UI
inject(BcToastService).success('Saved');
const confirmed = await inject(BcModalService).confirm({
  heading: 'Delete?',
  message: 'This cannot be undone.',
  danger: true,
});
```

## Peer dependencies

`@angular/core`, `@angular/common`, `@angular/forms` ^22, and `rxjs` ^7.4.

## License

MIT
