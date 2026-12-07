# Changesets

Every pull request that changes the published library adds a changeset:

```bash
npm run changeset
```

Pick the bump according to [semantic versioning](https://semver.org):

| Bump    | When                                                                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `patch` | Bug fixes, docs, internal refactors with no API change                                                                                       |
| `minor` | New components, inputs, outputs or tokens (backwards compatible)                                                                             |
| `major` | Removing or renaming anything exported from `public-api.ts`, changing a selector, input, output or token name, or changing default behaviour |

On merge to `main`, the release workflow opens a **Version Packages** PR that bumps the version and writes
`CHANGELOG.md`. Merging that PR publishes to npm.
