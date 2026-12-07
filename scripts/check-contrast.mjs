#!/usr/bin/env node
/**
 * Verifies that Beacon's colour tokens meet WCAG 2.2 AA contrast in every theme.
 *
 * jsdom (used by unit tests) cannot compute styles, so axe's colour-contrast rule
 * is disabled there. This script closes the gap by checking the token pairs the
 * components actually render together.
 *
 *   node scripts/check-contrast.mjs
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cssPath = fileURLToPath(
  new URL('../projects/ngx-beacon-ui/src/styles/beacon.css', import.meta.url),
);
const css = readFileSync(cssPath, 'utf8');

/** [foreground, background, minimum ratio, what it is] */
const PAIRS = [
  ['text', 'bg', 4.5, 'body text on page'],
  ['text', 'surface', 4.5, 'body text on surfaces'],
  ['text', 'surface-muted', 4.5, 'text on table headers'],
  ['text-muted', 'surface', 4.5, 'hints, captions'],
  ['text-muted', 'surface-muted', 4.5, 'table header text'],
  ['text', 'primary-subtle', 4.5, 'selected row text'],
  ['primary', 'surface', 4.5, 'ghost buttons, links, toast actions'],
  ['on-primary', 'primary', 4.5, 'primary button label'],
  ['on-danger', 'danger', 4.5, 'danger button label'],
  ['danger', 'surface', 4.5, 'error messages'],
  ['border-strong', 'surface', 3, 'form control borders (1.4.11)'],
  ['focus', 'surface', 3, 'focus ring (1.4.11)'],
  ['success', 'surface', 3, 'success icon / accent (1.4.11)'],
  ['warning', 'surface', 3, 'warning icon / accent (1.4.11)'],
  ['info', 'surface', 3, 'info icon / accent (1.4.11)'],
];

function block(selector) {
  // Match at the start of a line so examples inside comments are ignored.
  const start = css.indexOf(`\n${selector}`);
  if (start === -1) throw new Error(`Selector not found: ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  return css.slice(open + 1, close);
}

function tokens(body) {
  const map = {};
  for (const [, name, value] of body.matchAll(/--bc-color-([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi))
    map[name] = value;
  return map;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const light = tokens(block(':root {'));
const themes = {
  light,
  dark: { ...light, ...tokens(block(":root[data-bc-theme='dark']")) },
};

let failures = 0;

// The dark palette is declared twice (explicit opt-in + prefers-color-scheme). Keep them identical.
const explicitDark = tokens(block(":root[data-bc-theme='dark']"));
const mediaStart = css.indexOf('@media (prefers-color-scheme: dark)');
const mediaDark = tokens(
  css.slice(css.indexOf('{', css.indexOf('{', mediaStart) + 1) + 1, css.indexOf('}', mediaStart)),
);
for (const name of new Set([...Object.keys(explicitDark), ...Object.keys(mediaDark)])) {
  if (explicitDark[name] !== mediaDark[name]) {
    console.log(
      `✗ dark token --bc-color-${name} differs: explicit ${explicitDark[name]} vs media ${mediaDark[name]}`,
    );
    failures++;
  }
}
for (const [theme, t] of Object.entries(themes)) {
  console.log(`\n${theme} theme`);
  for (const [fg, bg, min, label] of PAIRS) {
    if (!t[fg] || !t[bg]) {
      console.log(`  ✗ missing token --bc-color-${!t[fg] ? fg : bg}`);
      failures++;
      continue;
    }
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(
      `  ${ok ? '✓' : '✗'} ${r.toFixed(2).padStart(5)}:1 (≥${min}) ${fg} on ${bg} — ${label}`,
    );
  }
}

if (failures) {
  console.error(`\n${failures} contrast check(s) failed.`);
  process.exit(1);
}
console.log('\nAll colour pairs meet WCAG 2.2 AA.');
