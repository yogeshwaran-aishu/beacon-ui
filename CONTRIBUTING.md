# Contributing to Beacon UI

Thanks for helping! This guide covers the workflow and the quality bar every component must meet.

## Setup

```bash
git clone https://github.com/yogeshwaran-aishu/beacon-ui.git
cd beacon-ui
npm install
npm start   # Storybook on :6006
```

## Workflow

1. Branch from `main`.
2. Make your change, with tests and a story.
3. Run `npm run verify`. This runs everything CI runs.
4. Add a changeset: `npm run changeset`. Choose `patch`, `minor` or `major` (see [`.changeset/README.md`](.changeset/README.md)).
5. Open a PR. Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (`feat(grid): …`, `fix(datepicker): …`).

## Component checklist

A component is ready to merge when it meets all of these:

**API design**

- [ ] Standalone, `ChangeDetectionStrategy.OnPush`, signal `input()` / `model()` / `output()`
- [ ] Selector prefixed `bc-` (elements) or `bc` (attributes). Prefer attribute components on native elements when semantics matter (see `BcButton`)
- [ ] Inputs have sensible defaults; booleans use `booleanAttribute` so `<bc-x disabled>` works
- [ ] Two-way state is a `model()` so it can be controlled or uncontrolled
- [ ] Exported from `public-api.ts`, with TSDoc on the class and every public input

**Accessibility**

- [ ] Uses native elements where possible; otherwise follows the matching [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) pattern
- [ ] Fully operable with the keyboard; focus is visible (`:focus-visible` + `--bc-focus-ring`) and managed on open and close
- [ ] Has an accessible name (the `label` / `heading` / `caption` input is `input.required`)
- [ ] State changes that aren't visible to assistive tech are announced (live region)
- [ ] Respects `prefers-reduced-motion` (use the `--bc-duration-*` tokens)
- [ ] The spec includes `expectNoA11yViolations()` for each meaningful state (default, error, open, selected)
- [ ] The Storybook **Accessibility** panel shows no violations in light **and** dark theme

**Styling**

- [ ] Only `--bc-*` tokens: no hard-coded colours, spacing or radii
- [ ] New colour pairs added to `scripts/check-contrast.mjs`

**Docs**

- [ ] A stories file next to the component, covering the main states and a realistic usage example

## Manual screen-reader smoke test

For changes to interactive behaviour, test with at least one of: VoiceOver with Safari (macOS), NVDA with Firefox or Chrome (Windows).
Check that the role, name and state are announced, and that focus never gets lost.

## Architecture decisions

Significant API or architecture changes need an ADR in [`docs/adr`](docs/adr). Copy an existing one and describe the
context, the decision, and its consequences.
