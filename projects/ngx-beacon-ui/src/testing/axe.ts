import axe from 'axe-core';

/**
 * Runs axe-core against a rendered element and fails with a readable report.
 *
 * `color-contrast` is disabled because jsdom does not compute styles; contrast
 * is covered by `scripts/check-contrast.mjs` (token pairs) and by the Storybook
 * a11y addon in a real browser.
 */
export async function expectNoA11yViolations(
  element: Element,
  disabledRules: string[] = [],
): Promise<void> {
  const rules: Record<string, { enabled: boolean }> = { 'color-contrast': { enabled: false } };
  for (const id of disabledRules) rules[id] = { enabled: false };

  const results = await axe.run(element, { rules, resultTypes: ['violations'] });
  const report = results.violations
    .map(
      (v) =>
        `\n[${v.impact}] ${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`,
    )
    .join('\n');

  expect(results.violations.length, `Accessibility violations:${report}`).toBe(0);
}
