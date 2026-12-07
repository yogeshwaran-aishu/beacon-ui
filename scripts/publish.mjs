#!/usr/bin/env node
/**
 * Publishes the built package (dist/ngx-aurora-ui) to npm if its version is not
 * on the registry yet, then creates the git tag. Called by the Changesets
 * GitHub Action after a "Version Packages" PR is merged; safe to run on every
 * push because already-published versions are skipped.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const dist = new URL('../dist/ngx-aurora-ui/', import.meta.url);
const { name, version } = JSON.parse(readFileSync(new URL('package.json', dist), 'utf8'));
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });

let published = false;
try {
  execFileSync('npm', ['view', `${name}@${version}`, 'version'], { stdio: 'pipe' });
  published = true;
} catch {
  // E404: this version has not been published yet.
}

if (published) {
  console.log(`${name}@${version} is already on npm, nothing to publish.`);
  process.exit(0);
}

const tag = version.includes('-') ? version.split('-')[1].split('.')[0] : 'latest';
run(
  'npm',
  ['publish', '--access', 'public', '--tag', tag, ...(process.env.CI ? ['--provenance'] : [])],
  {
    cwd: dist,
  },
);
// `changeset tag` prints "New tag: ngx-aurora-ui@x.y.z", which the Changesets action turns into a GitHub release.
run('npx', ['changeset', 'tag']);
