# 0003 — Modals use native `<dialog>` + `showModal()`

**Status:** Accepted

## Context

A correct modal needs a focus trap, an inert background, Esc to close, focus return, top-layer stacking
(no `z-index` wars), and a backdrop. Hand-rolled implementations (CDK overlay, portals) are large and get
these subtly wrong, especially _inert background_ for screen-reader virtual cursors.

## Decision

`BcModal` wraps a native `<dialog>` opened with `showModal()`. `BcModalService` creates a host component
attached to `ApplicationRef` and renders the caller's component inside the same `BcModal`, so declarative
and programmatic modals share one implementation.

## Consequences

- The browser supplies the focus trap, `inert`, top layer, `::backdrop` and Esc (`cancel` event).
- Supported in all evergreen browsers. jsdom lacks it, so the component falls back to toggling the `open`
  attribute, which keeps unit tests meaningful. Real-browser behaviour is checked in Storybook.
- We still save and restore focus ourselves, because not every browser restores it on `close()`.
- Non-dismissible modals (`[dismissible]="false"`) cancel the `cancel` event, for decisions the user must make.
