#!/usr/bin/env node
/**
 * Replaces the OWNER placeholder in repository URLs with your GitHub user or org.
 *
 *   npm run setup:repo -- your-github-name
 */
import { readFileSync, writeFileSync } from 'node:fs';

const owner = process.argv[2];
if (!owner || !/^[A-Za-z0-9-]+$/.test(owner)) {
  console.error('Usage: npm run setup:repo -- <github-user-or-org>');
  process.exit(1);
}

const files = [
  'README.md',
  'projects/ngx-aurora-ui/package.json',
  'projects/ngx-aurora-ui/README.md',
  'CONTRIBUTING.md',
];
for (const file of files) {
  const before = readFileSync(file, 'utf8');
  const after = before
    .replaceAll('github.com/OWNER/', `github.com/${owner}/`)
    .replaceAll('OWNER.github.io', `${owner}.github.io`);
  if (after !== before) {
    writeFileSync(file, after);
    console.log(`updated ${file}`);
  }
}
