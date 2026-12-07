# 0002 — Data grid is a semantic `<table>`, not `role="grid"`

**Status:** Accepted

## Context

ARIA offers two patterns for tabular data. `role="grid"` is an _interactive widget_: one tab stop, arrow-key
cell navigation, and a custom focus model. A plain `<table>` is a _static structure_ whose interactive pieces
(buttons, checkboxes) sit in the normal tab order.

## Decision

`AuDataGrid` renders a semantic `<table>` with `<caption>`, `scope="col"` headers, and `aria-sort`. Every
interactive part is a native control: sort headers are `<button>`s, selection uses checkboxes or radios, and
page size uses a `<select>`.

## Consequences

- Screen-reader table navigation (e.g. VoiceOver/NVDA table commands) works out of the box.
- No custom focus model, so far less code and fewer screen-reader quirks.
- With many interactive cells there are many tab stops. If we add inline cell editing, we will revisit this and
  offer an opt-in `role="grid"` mode with roving tabindex.
- The scroll container is focusable (`tabindex="0"`, `role="region"`, labelled by the caption) so keyboard users
  can scroll wide tables (WCAG 2.1.1, axe `scrollable-region-focusable`).
