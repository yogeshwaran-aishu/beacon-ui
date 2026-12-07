# 0005 — Changesets + semantic versioning; `public-api.ts` is the contract

**Status:** Accepted

## Context

Consumers need to upgrade without fear. Hand-edited versions and changelogs drift, and it is easy to break the
API by accident when anything in `src/lib` can be imported.

## Decision

- The **only** public API is what `projects/ngx-beacon-ui/src/public-api.ts` exports. Package `exports` stop deep imports.
- Every PR that changes the library adds a **changeset** that declares `patch` / `minor` / `major` and a
  user-facing note. CI fails a PR that changes the package without one.
- On `main`, the Changesets action keeps a "Version Packages" PR open. Merging it bumps the version, writes
  `CHANGELOG.md`, publishes to npm with provenance, tags, and creates a GitHub release.

### What counts as breaking (major)

Removing or renaming an export, selector, input, output or CSS token; changing an input's type to a narrower
one; changing default behaviour; raising the minimum Angular peer version.

## Consequences

- The version and changelog are reviewed in a PR like any other change.
- Contributors must think about impact when they open a PR, not when the release goes out.
- While on `0.x`, minor bumps may contain breaking changes (standard semver for initial development).
  `1.0.0` will be cut once the API has been stable for a few releases.
