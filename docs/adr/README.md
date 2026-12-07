# Architecture decision records

Short records of decisions that shape the library's public API or architecture. Each one names the context,
the decision, and what it costs us, so future contributors can tell a deliberate trade-off from an accident.

| #                                                 | Decision                                                          | Status   |
| ------------------------------------------------- | ----------------------------------------------------------------- | -------- |
| [0001](0001-css-custom-properties-for-theming.md) | Theme with CSS custom properties, not Sass                        | Accepted |
| [0002](0002-data-grid-semantic-table.md)          | Data grid is a semantic `<table>`, not `role="grid"`              | Accepted |
| [0003](0003-native-dialog-for-modals.md)          | Modals use native `<dialog>` + `showModal()`                      | Accepted |
| [0004](0004-form-controls-own-ngcontrol.md)       | Form controls register on `NgControl` themselves                  | Accepted |
| [0005](0005-changesets-and-semver.md)             | Changesets + semantic versioning; `public-api.ts` is the contract | Accepted |
