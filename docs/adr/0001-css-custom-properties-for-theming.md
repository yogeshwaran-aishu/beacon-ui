# 0001 — Theme with CSS custom properties, not Sass

**Status:** Accepted

## Context

Consumers need brand themes, dark mode, and sometimes a differently themed region on one page. Sass theming
(mixins, `@use` with configuration) only works at build time, forces every consumer onto Sass, and can't switch
at runtime without shipping every theme.

## Decision

All visual decisions are **design tokens** exposed as CSS custom properties (`--bc-*`) in one stylesheet,
`ngx-beacon-ui/styles/beacon.css`. Components only read tokens; they never hard-code colours, spacing or radii.
Dark mode is a second set of token values, selected by `[data-bc-theme]` or `prefers-color-scheme`.

## Consequences

- Runtime switching is one attribute change (`BcThemeService`), with no re-render.
- Themes can be scoped to any subtree because custom properties inherit.
- Works with plain CSS, Tailwind, Sass, or anything else.
- No compile-time checking of token names, so a typo fails silently. Mitigation: the token list is
  documented in Storybook, and `scripts/check-contrast.mjs` fails CI if a contrast-critical token is missing.
- The dark palette is declared twice (explicit + media query), because CSS cannot share a declaration block
  between a selector and a media query. The contrast script asserts the two copies are identical.
