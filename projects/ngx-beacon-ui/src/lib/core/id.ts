let nextId = 0;

/**
 * Returns a document-unique id used to wire up `aria-labelledby`,
 * `aria-describedby` and `for` attributes between elements.
 */
export function uniqueId(prefix = 'bc'): string {
  return `${prefix}-${++nextId}`;
}
