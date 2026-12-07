# Beacon UI

**Accessible, themeable Angular components, built on signals.**

[![CI](https://github.com/yogeshwaran-aishu/beacon-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/yogeshwaran-aishu/beacon-ui/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/ngx-beacon-ui.svg)](https://www.npmjs.com/package/ngx-beacon-ui)
[![Storybook](https://img.shields.io/badge/docs-storybook-ff4785.svg)](https://yogeshwaran-aishu.github.io/beacon-ui/)
[![WCAG 2.2 AA](https://img.shields.io/badge/a11y-WCAG%202.2%20AA-4338ca.svg)](#accessibility)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

`ngx-beacon-ui` is a publishable Angular 22 component library: a **data grid**, **date picker**, **toast**, **modal**, and
**form controls**. It comes with Storybook docs, axe-core accessibility tests, CSS-variable theming, and automated
semantic-versioned releases to npm.

**[Live Storybook →](https://yogeshwaran-aishu.github.io/beacon-ui/)**

---

## Components

| Component     | Selector / API                                                   | Highlights                                                                                                                                  |
| ------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Data grid     | `<bc-data-grid>` + `ng-template[bcCell]`                         | Sort, quick filter, pagination, single/multi select, custom cells, **server-side mode**, `aria-sort`, live result announcements             |
| Date picker   | `<bc-date-picker>`, `<bc-calendar>`                              | Type or pick; WAI-ARIA APG dialog pattern; full keyboard grid; min/max/`dateFilter`; locale and first-day-of-week; built-in form validators |
| Toast         | `BcToastService`                                                 | `success / info / warning / error`; polite vs assertive live regions; pause on hover/focus; actions; `provideAuToast()` config              |
| Modal         | `<bc-modal>`, `BcModalService`                                   | Native `<dialog>`; `[(open)]` or `open(Component, { data })` → `afterClosed`; `confirm()` helper                                            |
| Form controls | `<bc-text-field>`, `<bc-select>`, `<bc-checkbox>`, `<bc-switch>` | `ControlValueAccessor`; automatic, touched-aware error messages; `[(value)]` without forms                                                  |
| Button        | `button[bcButton]`, `a[bcButton]`                                | Native element semantics; variants, sizes, loading, icon-only                                                                               |
| Theme         | `BcThemeService`, `beacon.css`                                   | Light / dark / system, brand overrides through CSS custom properties                                                                        |

## Quick start

```bash
npm install ngx-beacon-ui
```

```css
/* src/styles.css */
@import 'ngx-beacon-ui/styles/beacon.css';
```

```ts
import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  BcButton,
  BcColumn,
  BcDataGrid,
  BcDatePicker,
  BcModalService,
  BcToastService,
} from 'ngx-beacon-ui';

interface User {
  id: number;
  name: string;
  email: string;
}

@Component({
  imports: [BcButton, BcDataGrid, BcDatePicker, ReactiveFormsModule],
  template: `
    <bc-date-picker label="Start date" [formControl]="start" />

    <bc-data-grid
      caption="Users"
      filterable
      selectionMode="multiple"
      [data]="users()"
      [columns]="columns"
      [trackBy]="byId"
      [(selection)]="selected"
    />

    <button bcButton variant="danger" [disabled]="!selected().length" (click)="remove()">
      Delete {{ selected().length }} users
    </button>
  `,
})
export class UsersPage {
  private readonly modal = inject(BcModalService);
  private readonly toast = inject(BcToastService);

  start = new FormControl<Date | null>(null, Validators.required);
  users = signal<User[]>([]);
  selected = signal<User[]>([]);
  byId = (u: User) => u.id;
  columns: BcColumn<User>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email' },
  ];

  async remove() {
    const ok = await this.modal.confirm({
      heading: 'Delete users?',
      message: 'This cannot be undone.',
      danger: true,
    });
    if (ok) this.toast.success(`${this.selected().length} users deleted`);
  }
}
```

Optional app-wide config:

```ts
bootstrapApplication(App, {
  providers: [provideAuToast({ position: 'top-end', duration: 4000 })],
});
```

## Theming

Every component reads design tokens such as `--bc-color-primary`, `--bc-radius-md` and `--bc-space-4`. A brand theme is a
handful of overrides, and dark mode is a second set of values:

```css
:root {
  --bc-color-primary: #0f766e;
  --bc-color-primary-hover: #115e59;
  --bc-radius-md: 4px;
}
:root[data-bc-theme='dark'] {
  --bc-color-primary: #5eead4;
  --bc-color-on-primary: #042f2e;
}
```

```ts
inject(BcThemeService).setTheme('dark'); // 'light' | 'dark' | 'system'
```

See the **Theming** page in Storybook for the full token reference.

## Accessibility

Accessibility is a release gate, not a nice-to-have:

- **Native elements first.** Real `<button>`, `<table>`, `<select>` and `<dialog>` give correct semantics and keyboard support for free.
- **WAI-ARIA APG patterns** for the date picker dialog and calendar grid (roving tabindex, full key map).
- **Automated axe-core checks** in every component's unit tests (`expectNoA11yViolations`), covering error, open and selected states.
- **Contrast is verified in CI.** `npm run check:contrast` tests every foreground/background token pair in light and dark against WCAG 2.2 AA.
- **Real-browser audit.** The Storybook a11y addon runs axe, including colour contrast, on every story.
- Live regions for toasts and grid status, `prefers-reduced-motion` support, visible `:focus-visible` rings, and labelled controls everywhere (the `label` input is required).

## Repository layout

```
beacon-ui/
├─ projects/ngx-beacon-ui/          ← the publishable library
│  ├─ src/lib/<component>/           component, spec (behaviour + axe), stories
│  ├─ src/styles/beacon.css          design tokens (shipped as ngx-beacon-ui/styles/beacon.css)
│  ├─ src/docs/*.mdx                 Storybook docs pages
│  ├─ src/public-api.ts              the public API contract
│  └─ .storybook/                    Storybook config (theme toolbar, a11y addon)
├─ scripts/
│  ├─ check-contrast.mjs             WCAG contrast gate for tokens
│  └─ publish.mjs                    idempotent npm publish + tag (used by CI)
├─ docs/adr/                         architecture decision records
├─ .changeset/                       pending release notes
└─ .github/workflows/                CI · release to npm · deploy Storybook to Pages
```

## Development

Requires Node 22.12+ (see `.nvmrc`).

```bash
npm install
npm start              # Storybook at http://localhost:6006
npm test               # Vitest + axe in watch mode
npm run verify         # everything CI runs: lint, contrast, tests + coverage, build, Storybook build
```

| Script                    | What it does                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run build`           | Builds the library to `dist/ngx-beacon-ui` (Angular Package Format, partial compilation) |
| `npm run test:ci`         | Runs the tests once, with coverage                                                       |
| `npm run lint`            | ESLint with angular-eslint (including template accessibility rules)                      |
| `npm run check:contrast`  | Checks token contrast against WCAG 2.2 AA                                                |
| `npm run build-storybook` | Static docs site in `storybook-static/`                                                  |
| `npm run changeset`       | Records a release note and a semver bump for your change                                 |

## Releases and versioning

The project follows [semantic versioning](https://semver.org), managed with [Changesets](https://github.com/changesets/changesets):

1. A PR that changes the library includes a changeset (`npm run changeset`). CI enforces it.
2. When merged to `main`, the **Release** workflow opens or updates a "Version Packages" PR with the version bump and `CHANGELOG.md`.
3. Merging that PR publishes to npm **with provenance**, tags the commit, and creates a GitHub release.

See [ADR 0005](docs/adr/0005-changesets-and-semver.md) for what counts as a breaking change.

## Publishing your fork

1. Push this repo to GitHub, then run `npm run setup:repo -- <your-github-name>` to fill in the URLs.
2. **npm:** if `ngx-beacon-ui` is taken by then, rename the package in `projects/ngx-beacon-ui/package.json`. Then either
   configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers) for `.github/workflows/release.yml` (recommended,
   no secret needed), or add an `NPM_TOKEN` repository secret (an npm automation token).
3. **Storybook:** in _Settings → Pages_, set **Source = GitHub Actions**. Each push to `main` deploys the docs.
4. **Actions:** in _Settings → Actions → General_, allow GitHub Actions to create pull requests (needed for the Version Packages PR).

## Design decisions

These are recorded as ADRs in [`docs/adr`](docs/adr):

- [Theming with CSS custom properties](docs/adr/0001-css-custom-properties-for-theming.md)
- [Data grid as a semantic table](docs/adr/0002-data-grid-semantic-table.md)
- [Native `<dialog>` for modals](docs/adr/0003-native-dialog-for-modals.md)
- [Form controls own their `NgControl`](docs/adr/0004-form-controls-own-ngcontrol.md)
- [Changesets and semver](docs/adr/0005-changesets-and-semver.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issues and PRs are welcome.

## License

[MIT](LICENSE)
