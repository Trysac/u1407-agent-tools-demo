/**
 * Builds the greeting the app shows for `name`.
 *
 * @param name - Who to greet. Surrounding whitespace is ignored.
 * @returns The greeting, for example `"Hello, Ada!"`, or `null` when `name` is empty after trimming.
 */
export function greet(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : `Hello, ${trimmed}!`;
}
